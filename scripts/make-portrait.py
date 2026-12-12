#!/usr/bin/env python3
"""
Turn the owner's photograph into a small stylised portrait plus an "eye rig" for the living portrait.

    python3 scripts/make-portrait.py [source_image] [--preview]

The source photo is LOCAL ONLY (assets/portrait/ is git-ignored). Nothing is uploaded anywhere.
Outputs, committed and safe to publish (a 224x260 stylised version, not the photograph; no EXIF, original never shipped):

  src/data/portrait.generated.ts         width/height (tiny, imported statically)
  src/data/portrait.pixels.generated.ts  RGB565 pixels of the face WITHOUT irises, base64 (lazy-loaded chunk)
  src/data/portrait.eyes.generated.ts    eye geometry + iris / catch-light sprites (RGBA, base64)

The browser composites: face -> iris (moves with the gaze) -> catch-light -> lid shading -> eyelid (blink).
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
OUT_EYES = ROOT / 'src/data/portrait.eyes.generated.ts'

W, H = 224, 260                    # output pixels (mid-res, stylised; not the photograph)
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


# ---------------------------------------------------------------------------------------------
# Eye rig. Coordinates are in SOURCE pixels (measured on the local photo; see --debug-eyes overlay).
# Each opening is bounded by two quadratic curves between the corners p0 and p1.
EYES = [
    dict(name='left',  p0=(333, 470), p1=(436, 471), up=451.0, lo=483.5, iris=(388.0, 462.0), r=21.0),
    dict(name='right', p0=(559, 471), p1=(664, 467), up=449.0, lo=479.0, iris=(611.0, 457.0), r=21.0),
]
K = W / (CROP[2] - CROP[0])           # source -> output scale


def cubic(p0, c1, c2, p1, n=64):
    t = np.linspace(0, 1, n)[:, None]
    return ((1 - t) ** 3 * np.array(p0) + 3 * (1 - t) ** 2 * t * np.array(c1)
            + 3 * (1 - t) * t ** 2 * np.array(c2) + t ** 3 * np.array(p1))


def ctrl(p0, p1, peak_y):
    """Two control points of a cubic whose midpoint height is peak_y (rounder than a quadratic)."""
    my = (p0[1] + p1[1]) / 2
    off = (peak_y - my) * 1.3333
    dx = p1[0] - p0[0]
    return [(p0[0] + 0.28 * dx, p0[1] + off), (p1[0] - 0.28 * dx, p1[1] + off)]


def opening_mask(shape, e):
    cu = ctrl(e['p0'], e['p1'], e['up'])
    cl = ctrl(e['p0'], e['p1'], e['lo'])
    poly = np.vstack([cubic(e['p0'], *cu, e['p1']), cubic(e['p1'], *cl[::-1], e['p0'])]).round().astype(np.int32)
    m = np.zeros(shape[:2], np.uint8)
    cv2.fillPoly(m, [poly], 255)
    return m, cu, cl


def lum(rgb):
    return rgb[..., 0] * 0.3 + rgb[..., 1] * 0.59 + rgb[..., 2] * 0.11


def build_rig(clean):
    """Return (clean image with irises removed, rig dict). `clean` is the cut-out RGB at source size (crop coords)."""
    x0, y0, _ = CROP
    toned = tone(clean)
    nopupil = clean.copy()
    rig = []
    for e in EYES:
        # crop-local coordinates
        sh = lambda p: (p[0] - x0, p[1] - y0)
        L = dict(e, p0=sh(e['p0']), p1=sh(e['p1']), iris=sh(e['iris']), up=e['up'] - y0, lo=e['lo'] - y0)
        mask, cu, cl = opening_mask(clean.shape, L)
        cx, cy = L['iris']
        r = L['r']
        yy, xx = np.mgrid[0:clean.shape[0], 0:clean.shape[1]]
        disc = ((xx - cx) ** 2 + (yy - cy) ** 2 <= (r + 1.5) ** 2)
        # sclera colour on both sides of the iris, sampled where it is bright and unsaturated
        def sample(x_lo, x_hi):
            reg = (mask > 0) & (xx >= x_lo) & (xx <= x_hi) & ~disc
            px = clean[reg]
            L_ = lum(px.astype(np.float32))
            sel = px[L_ >= np.percentile(L_, 80)]
            c = sel.mean(axis=0)
            # the photo's sclera is in shadow under the lid; lift it towards a natural warm off-white
            return np.clip(c * 1.10 + np.array([8, 6, 2]), 0, 245)
        left_c = sample(L['p0'][0] + 12, cx - r - 1)
        right_c = sample(cx + r + 1, L['p1'][0] - 12)
        t = np.clip((xx - (cx - r)) / (2 * r), 0, 1)[..., None]
        fill = left_c * (1 - t) + right_c * t
        # 'nopupil' must keep the opening shape: paint only inside opening, feathered
        m = cv2.GaussianBlur(((mask > 0) & disc).astype(np.float32), (0, 0), 1.2)[..., None]
        nopupil = (nopupil * (1 - m) + fill * m).astype(np.uint8)

        # ---- iris sprite from the toned original ----
        R = int(r + 3)
        x_a, y_a = int(round(cx)) - R, int(round(cy)) - R
        size = 2 * R + 1
        patch = toned[y_a:y_a + size, x_a:x_a + size].astype(np.float32)
        py, px_ = np.mgrid[0:size, 0:size]
        ccx, ccy = cx - x_a, cy - y_a
        dist = np.hypot(px_ - ccx, py - ccy)
        disc_a = np.clip((r - dist) / 1.5 + 0.5, 0, 1)                         # soft disc
        vis = (mask[y_a:y_a + size, x_a:x_a + size] > 0).astype(np.float32)    # what the lid left visible
        a = disc_a * vis
        # specular catch-lights: bright pixels inside the disc -> separate glint layer, hole filled from iris
        Lp = lum(patch)
        spec = ((Lp > 150) & (disc_a > 0.5)).astype(np.uint8)
        spec = cv2.dilate(spec, np.ones((3, 3), np.uint8))
        patch_fill = cv2.inpaint(patch.astype(np.uint8), spec * 255, 4, cv2.INPAINT_TELEA).astype(np.float32)
        # rebuild the part hidden by the lids: mirror the visible lower half around the centre row, then average colour
        flip = patch_fill[::-1]
        fa = (a[::-1])
        fcy = ccy
        # mirror about row ccy: row y -> 2*ccy - y
        M = np.float32([[1, 0, 0], [0, -1, 2 * ccy]])
        flip = cv2.warpAffine(patch_fill, M, (size, size), flags=cv2.INTER_LINEAR)
        fa = cv2.warpAffine(a, M, (size, size), flags=cv2.INTER_LINEAR)
        col = patch_fill * a[..., None] + flip * (fa * (1 - a))[..., None]
        tot = a + fa * (1 - a)
        iris_mean = (patch_fill * a[..., None]).sum((0, 1)) / max(a.sum(), 1e-3)
        col = np.where(tot[..., None] > 0.05, col / np.maximum(tot[..., None], 1e-3), iris_mean)
        # sclera-side contamination: keep colours below a brightness ceiling (iris is dark)
        col = np.minimum(col, np.array([140, 100, 85], np.float32) + 0 * col)
        sprite_a = disc_a
        sprite = np.dstack([col, sprite_a * 255]).astype(np.float32)
        # glint layer: the specular pixels only (soft)
        g_a = cv2.GaussianBlur(spec.astype(np.float32), (0, 0), 0.8) * (disc_a > 0.5)
        glint = np.dstack([np.clip(patch, 0, 255), g_a * 255]).astype(np.float32)

        s_out = int(round(size * K))
        def to_out(img):
            premult = img.copy()
            premult[..., :3] *= (img[..., 3:4] / 255.0)
            small = cv2.resize(premult, (s_out, s_out), interpolation=cv2.INTER_AREA)
            al = small[..., 3:4]
            rgb = np.where(al > 1, small[..., :3] / np.maximum(al / 255.0, 1e-3), 0)
            return np.dstack([np.clip(rgb, 0, 255), al]).astype(np.uint8)
        spr = to_out(sprite)
        gl = to_out(glint)
        # lid skin colour = skin just above the lash line, taken from the toned image
        ux, uy = int((L['p0'][0] + L['p1'][0]) / 2), int(L['up'] - 14)
        lid = toned[uy - 3:uy + 3, ux - 10:ux + 10].reshape(-1, 3).mean(axis=0)
        lash = np.array([58, 38, 32])
        o = lambda p: [round(p[0] * K, 2), round(p[1] * K, 2)]
        rig.append(dict(
            name=e['name'], p0=o(L['p0']), p1=o(L['p1']), cu=[o(q) for q in cu], cl=[o(q) for q in cl], c=o((cx, cy)), r=round(r * K, 2),
            s=s_out, sprite=base64.b64encode(spr.tobytes()).decode(), glint=base64.b64encode(gl.tobytes()).decode(),
            lid=[int(v) for v in lid], lash=[int(v) for v in lash],
        ))
    return nopupil, rig


def add_lid_colours(rig, out):
    """Eyelid skin colours, sampled from the finished face just above the lash line and just below the eye."""
    for e in rig:
        cx = (e['p0'][0] + e['p1'][0]) / 2
        top = (e['cu'][0][1] + e['cu'][1][1]) / 2 * 0.75 + e['p0'][1] * 0.25   # approx. upper margin at mid
        bot = (e['cl'][0][1] + e['cl'][1][1]) / 2 * 0.75 + e['p0'][1] * 0.25
        def mean(y0, y1):
            r = out[int(y0):int(y1) + 1, int(cx - 9):int(cx + 9)].reshape(-1, 3)
            return r.mean(axis=0)
        above = mean(top - 7, top - 4)
        below = mean(bot + 4, bot + 7)
        e['lid'] = [int(v) for v in above]
        e['lidLow'] = [int(v) for v in (above * 0.45 + below * 0.55)]


def debug_overlay(rgb, path):
    x0, y0, _ = CROP
    from PIL import ImageDraw
    img = Image.fromarray(rgb).convert('RGB')
    d = ImageDraw.Draw(img)
    for e in EYES:
        sh = lambda p: (p[0] - x0, p[1] - y0)
        P0, P1 = sh(e['p0']), sh(e['p1'])
        for pk in (e['up'] - y0, e['lo'] - y0):
            c = ctrl(P0, P1, pk)
            d.line([tuple(q) for q in cubic(P0, c[0], c[1], P1)], fill=(0, 255, 0), width=1)
        cx, cy = sh(e['iris'])
        d.ellipse([cx - e['r'], cy - e['r'], cx + e['r'], cy + e['r']], outline=(255, 0, 255))
    img.crop((250, 400, 780, 520)).resize((1590, 360), Image.LANCZOS).save(path)


if __name__ == '__main__':
    if not SRC.exists():
        sys.exit(f'Source photo not found: {SRC}\nKeep it locally at assets/portrait/portrait-source.png (it is git-ignored).')
    rgb = load(SRC)
    clean, alpha = cut_out(rgb)
    if '--debug-eyes' in sys.argv:
        debug_overlay(clean, '/tmp/eyes-debug.png')
        print('debug overlay: /tmp/eyes-debug.png')
    face, rig = build_rig(clean)
    out, a = downsample(tone(face), alpha)
    add_lid_colours(rig, out)
    codes = encode(out, a)
    OUT_PIX.write_text(
        '// AUTO-GENERATED by scripts/make-portrait.py. Do not edit by hand.\n'
        '// RGB565 little-endian pixels, row-major; 0x0000 = transparent. Stylised face without irises; not the photograph.\n'
        f'const data = "{base64.b64encode(codes.astype("<u2").tobytes()).decode()}";\n'
        'export default data;\n'
    )
    OUT_META.write_text(
        '// AUTO-GENERATED by scripts/make-portrait.py. Do not edit by hand.\n'
        f'export const PORTRAIT_W = {W};\nexport const PORTRAIT_H = {H};\n'
    )
    OUT_EYES.write_text(
        '// AUTO-GENERATED by scripts/make-portrait.py. Do not edit by hand.\n'
        '// Eye geometry (output pixels) and iris / catch-light sprites (RGBA, base64).\n'
        'export interface EyeRig { name: string; p0: number[]; p1: number[]; cu: number[][]; cl: number[][]; c: number[]; r: number; s: number; sprite: string; glint: string; lid: number[]; lidLow: number[]; lash: number[]; }\n'
        f'export const EYES: EyeRig[] = {json.dumps(rig)};\n'
    )
    print(f'wrote portrait data: {W}x{H}px, face {OUT_PIX.stat().st_size // 1024} KB, eyes {OUT_EYES.stat().st_size // 1024} KB')
    if '--preview' in sys.argv:
        preview(out, a, '/tmp/portrait-preview.png')
        print('preview: /tmp/portrait-preview.png')
