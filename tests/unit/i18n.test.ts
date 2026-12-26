import { describe, expect, it } from 'vitest';
import { en } from '../../src/i18n/en';
import { es } from '../../src/i18n/es';
import { t } from '../../src/i18n';

describe('i18n', () => {
  it('has the same keys in both languages', () => {
    expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
  });

  it('has no empty strings', () => {
    for (const value of [...Object.values(en), ...Object.values(es)]) {
      expect(value.trim()).not.toBe('');
    }
  });

  it('fills the signature name', () => {
    expect(t('en', 'about.thanks')).toBe('Thank you for choosing Angelic Creations Pastry.');
  });
});
