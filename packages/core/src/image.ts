/** The normalized URL if `v` is a web link (http/https), otherwise ''. Rejects data:, blob: and file: URLs. */
export function imageLink(v: string): string {
  const s = v.trim();
  if (!/^https?:\/\//i.test(s)) return '';
  try {
    return new URL(s).href;
  } catch {
    return '';
  }
}
