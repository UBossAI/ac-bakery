/** US numbers only. A leading country code 1 is dropped. */
function digits(value: string): string {
  const all = value.replace(/\D/g, '');
  // US area codes never start with 1, so a leading 1 is the country code.
  return (all.startsWith('1') ? all.slice(1) : all).slice(0, 10);
}

/** Format as (xxx) xxx-xxxx while the customer types. */
export function formatPhone(value: string): string {
  const d = digits(value);
  if (d.length === 0) return '';
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export function toE164(value: string): string | null {
  const d = digits(value);
  return d.length === 10 ? `+1${d}` : null;
}
