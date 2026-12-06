/**
 * Education details. Only facts that are consistent everywhere are shown.
 *
 * TODO(verify): the degree and year are still unconfirmed. The previous brief said
 * "BCA, completed 2025"; the latest brief says "B.Tech Computer Science, completed 2026".
 * Set `degree` and `year` below once confirmed. Until then they are hidden.
 */
export const education = {
  university: 'RKDF University, Bhopal',
  degree: null as string | null,
  year: null as string | null,
};

export function educationLines(): string[] {
  const out: string[] = [];
  if (education.degree) out.push(education.degree);
  out.push(education.university);
  if (education.year) out.push(`Completed: ${education.year}`);
  return out;
}

export function educationMarkdown(): string {
  let md = '# Education\n\n';
  if (education.degree) md += `## ${education.degree}\n\n`;
  md += `**${education.university}**\n`;
  if (education.year) md += `\nCompleted: ${education.year}\n`;
  return md;
}
