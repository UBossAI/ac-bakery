/** Trim, drop HTML tags and control characters, and cap the length. Line breaks are kept. */
export function sanitize(value: string, max: number): string {
  return (
    value
      .replace(/<[^>]*>/g, '')
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u0009\u000b-\u001f\u007f<>]/g, '')
      .trim()
      .slice(0, max)
  );
}
