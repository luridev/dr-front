export function encodeTabKey(key: string): string {
  return key.replace(/[% \t\n\f\r]/gu, encodeURIComponent);
}
