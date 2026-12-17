const MAP: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function esc(s: string): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => MAP[c]);
}

/** Multi-line text → escaped lines joined with <br>. */
export function escLines(s: string): string {
  return String(s ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map(esc)
    .join('<br>');
}

/** Strips characters that could break out of a CSS declaration. */
export function cssValue(s: string): string {
  return String(s ?? '').replace(/[<>{};\\]/g, '').trim();
}
