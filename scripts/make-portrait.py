#!/usr/bin/env python3
"""
Turn the owner's photograph into a small colour pixel buffer for the terminal portrait.

    python3 scripts/make-portrait.py [source_image] [--preview]

The source photo is LOCAL ONLY (assets/portrait/ is git-ignored). Nothing is uploaded anywhere.
Outputs, both committed and safe to publish (a 112x130 pixel thumbnail, not the photograph):

  src/data/portrait.generated.ts         width/height, colour palette (tiny, imported statically)
  src/data/portrait.pixels.generated.ts  RGB565 pixels as base64 (lazy-loaded chunk)

The browser draws the same buffer three ways: colour half-block, pixel terminal, colour ASCII.
Requires: pillow, numpy, opencv-python.
"""
import sys, base64, json, pathlib
import numpy as np
import cv2
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC = pathlib.Path(ARGS[0]) if ARGS else ROOT / 'assets/portrait/portrait-source.png'
OUT_META = ROOT / 'src/data/portrait.generated.ts'
OUT_PIX = ROOT / 'src/data/portrait.pixels.generated.ts'

W, H = 112, 130                    # output pixels (H even: half-block = 2 pixels per character row)
CROP = (70, 0, 960)                # x0, y0, x1 in source pixels (hair to collar); height follows from W:H
TERM_BG = np.array([12, 12, 12], np.float32)   # tailwind `term` colour, used to blend soft edges
PALETTE_SIZE = 40


def load(path):
    im = Image.open(path).convert('RGBA')
    flat = Image.alpha_composite(Image.new('RGBA', im.size, (255, 255, 255, 255)), im).convert('RGB')
    x0, y0, x1 = CROP
    h = int(round((x1 - x0) * H / W))
    return np.array(flat.crop((x0, y0, x1, y0 + h)))


def cut_out(rgb):
    """Separate subject from the white backdrop; return (clean colour, soft alpha)."""
    # Backdrop = bright AND neutral; the cream shirt collar is bright but tinted, so it stays.
    white = ((rgb.min(axis=2) > 200) & ((rgb.max(axis=2).astype(int) - rgb.min(axis=2)) < 18)).astype(np.uint8)
    _, lab = cv2.connectedComponents(white)
    border = set(lab[0, :]) | set(lab[-1, :]) | set(lab[:, 0]) | set(lab[:, -1])
    border.discard(0)
    bg = np.isin(lab, list(border)).astype(np.uint8)
    fg = 1 - bg
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    core = cv2.erode(fg, np.ones((9, 9), np.uint8))          # trusted interior
    band = (fg == 1) & (core == 0)                            # edge pixels contaminated by white
    # Re-paint the contaminated edge (and the backdrop) from the trusted interior only,
    # so no white leaks into edge pixels.
    clean = cv2.inpaint(rgb, ((band) | (fg == 0)).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
    alpha = cv2.GaussianBlur(cv2.erode(fg, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.4)
    return clean, alpha


def tone(rgb):
    """Natural colour, deeper hair/beard shadows, local contrast for curls, beard texture and eyes."""
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
    L = lab[..., 0] / 255.0
    # Darken the shadows (hair, beard, pupils), keep skin highlights.
    Lc = np.where(L < 0.5, 0.5 * (L / 0.5) ** 1.22, L)
    Lc = np.clip((Lc - 0.5) * 1.1 + 0.5 + 0.005, 0, 1)
    Lc = np.where(Lc > 0.72, 0.72 + (Lc - 0.72) * 0.72, Lc)      # soft shoulder: keep skin highlights natural
    # Local contrast: broad (curls / beard mass) + fine (eyes, brows, lips).
    broad = cv2.GaussianBlur(Lc, (0, 0), 9)
    Lc = np.clip(Lc + 0.55 * (Lc - broad), 0, 1)
    fine = cv2.GaussianBlur(Lc, (0, 0), 1.6)
    Lc = np.clip(Lc + 0.55 * (Lc - fine), 0, 1)
    lab[..., 0] = Lc * 255
    out = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
    hsv = cv2.cvtColor(out, cv2.COLOR_RGB2HSV).astype(np.float32)
    hsv[..., 1] *= 1.06
    return cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB)


def downsample(rgb, alpha):
    """Alpha-weighted area resample so edge pixels do not pick up the backdrop."""
    a = alpha[..., None]
    num = cv2.resize((rgb.astype(np.float32) * a), (W, H), interpolation=cv2.INTER_AREA)
    den = cv2.resize(alpha, (W, H), interpolation=cv2.INTER_AREA)[..., None]
    col = num / np.maximum(den, 1e-3)
    blur = cv2.GaussianBlur(col, (0, 0), 0.8)
    col = np.clip(col * 1.35 - blur * 0.35, 0, 255)             # light final sharpen at output size
    # Outline pixels: pull toward the darkest neighbour so stray bright strands do not read as white specks.
    edge = ((den < 0.985) & (den >= 0.35))[..., 0]
    mn = cv2.erode(np.where(den >= 0.35, col, 255).astype(np.float32), np.ones((3, 3), np.uint8))
    col = np.where(edge[..., None], 0.35 * col + 0.65 * np.minimum(col, mn), col)
    # Any grey/white pixel on the hair outline (above the collar) is a leftover backdrop speck: darken it.
    mx, mnc = col.max(axis=2), col.min(axis=2)
    sat = (mx - mnc) / np.maximum(mx, 1)
    rows = (np.arange(H) < int(H * 0.78))[:, None]
    opaque = (den[..., 0] >= 0.35).astype(np.uint8)
    near_edge = (opaque == 1) & (cv2.erode(opaque, np.ones((7, 7), np.uint8)) == 0)   # outer ~3px ring
    speck = near_edge & rows & (sat < 0.30) & (mx > 80)
    col = np.where(speck[..., None], col * 0.4, col)
    out = col * den + TERM_BG * (1 - den)                         # soft edge toward terminal background
    return out, den[..., 0]


def encode(out, alpha):
    r, g, b = [np.clip(out[..., i], 0, 255).astype(np.uint16) for i in range(3)]
    v = ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3)
    v = np.maximum(v, 0x0821)                                     # 0x0000 is reserved for "transparent"
    v[alpha < 0.35] = 0
    return v


def palette(out, alpha):
    small = cv2.resize(out.astype(np.uint8), (56, int(56 * H / W)), interpolation=cv2.INTER_AREA)
    sa = cv2.resize(alpha, (56, int(56 * H / W)), interpolation=cv2.INTER_AREA)
    px = small[sa >= 0.35]
    q = Image.fromarray(px.reshape(1, -1, 3)).quantize(colors=PALETTE_SIZE, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pal = np.array(q.getpalette()[: PALETTE_SIZE * 3], np.uint8).reshape(-1, 3)
    return ['#%02x%02x%02x' % tuple(c) for c in pal]


def preview(out, alpha, path):
    bg = np.array([12, 12, 12], np.float32)
    img = np.where(alpha[..., None] >= 0.35, out, bg).astype(np.uint8)
    Image.fromarray(img).resize((W * 6, H * 6), Image.NEAREST).save(path)


if __name__ == '__main__':
    if not SRC.exists():
        sys.exit(f'Source photo not found: {SRC}\nKeep it locally at assets/portrait/portrait-source.png (it is git-ignored).')
    rgb = load(SRC)
    clean, alpha = cut_out(rgb)
    out, a = downsample(tone(clean), alpha)
    codes = encode(out, a)
    OUT_PIX.write_text(
        '// AUTO-GENERATED by scripts/make-portrait.py. Do not edit by hand.\n'
        '// RGB565 little-endian pixels, row-major; 0x0000 = transparent. A thumbnail, not the photograph.\n'
        f'const data = "{base64.b64encode(codes.astype("<u2").tobytes()).decode()}";\n'
        'export default data;\n'
    )
    OUT_META.write_text(
        '// AUTO-GENERATED by scripts/make-portrait.py. Do not edit by hand.\n'
        f'export const PORTRAIT_W = {W};\nexport const PORTRAIT_H = {H};\n'
        f'export const PORTRAIT_PALETTE: string[] = {json.dumps(palette(out, a))};\n'
    )
    print(f'wrote {OUT_META.name} + {OUT_PIX.name}: {W}x{H}px, {OUT_PIX.stat().st_size // 1024} KB')
    if '--preview' in sys.argv:
        preview(out, a, '/tmp/portrait-preview.png')
        print('preview: /tmp/portrait-preview.png')
