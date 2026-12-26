import type { Dictionary, MessageKey } from '../../i18n';

/** Read a string from the dictionary the island received, filling `{name}` placeholders. */
export function translator(dictionary: Dictionary) {
  return (key: string, values: Record<string, string | number> = {}): string =>
    dictionary[key as MessageKey].replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
}
export type Translate = ReturnType<typeof translator>;
