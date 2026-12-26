import { business } from '../config/business';
import { en } from './en';
import { es } from './es';

export type Lang = 'en' | 'es';
export type MessageKey = keyof typeof en;
export type Dictionary = Record<MessageKey, string>;

export const dictionaries: Record<Lang, Dictionary> = { en, es };
export const paths: Record<Lang, string> = { en: '/', es: '/es/' };

/** Look up a string. `{signature}` and `{shortName}` are filled from the business config. */
export function t(lang: Lang, key: MessageKey): string {
  return dictionaries[lang][key]
    .replace('{signature}', business.signature)
    .replace('{shortName}', business.shortName);
}
