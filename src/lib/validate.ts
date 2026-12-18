/** Turns "98200 12345", "+91 98200-12345" or "098200 12345" into "+919820012345", or null. */
export function cleanPhone(raw: string) {
  let d = raw.replace(/[^\d]/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null;
}

export function cleanName(raw: string) {
  const n = raw.trim().replace(/\s+/g, " ");
  return n.length >= 2 && n.length <= 80 ? n : null;
}
