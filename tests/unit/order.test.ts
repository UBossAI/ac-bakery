import { describe, expect, it, vi } from 'vitest';
import { fromPrice, servings, sizeOptions } from '../../src/components/order/estimate';
import { fitWithin } from '../../src/components/order/image';
import { buildPayload } from '../../src/components/order/payload';
import { formatPhone, toE164 } from '../../src/components/order/phone';
import { sanitize } from '../../src/components/order/sanitize';
import { initialState, stepsFor } from '../../src/components/order/state';
import { translator } from '../../src/components/order/strings';
import { submitOrder } from '../../src/components/order/submit';
import { minEventDate, validateStep } from '../../src/components/order/validate';
import { dictionaries } from '../../src/i18n';

const today = new Date(2026, 11, 30);

describe('servings and estimate', () => {
  it('gives a party to wedding range and adds tiers together', () => {
    expect(servings([6], 'double')).toEqual({ min: 12, max: 12 });
    expect(servings([8], 'double')).toEqual({ min: 20, max: 24 });
    expect(servings([6, 8], 'double')).toEqual({ min: 32, max: 36 });
  });

  it('applies the triple stack multiplier, rounded', () => {
    expect(servings([10], 'triple')).toEqual({ min: 35, max: 48 });
  });

  it('prices single and tiered cakes, with the add-on per tier', () => {
    expect(fromPrice([8], 'double')).toBe(95);
    expect(fromPrice([12], 'triple')).toBe(190);
    expect(fromPrice([6, 8, 10], 'double')).toBe(330);
    expect(fromPrice([6, 8], 'triple')).toBe(225);
    expect(fromPrice([12, 6], 'double')).toBeNull();
  });

  it('offers only the defined combinations', () => {
    expect(sizeOptions(2)).toEqual([
      [6, 8],
      [8, 10],
      [10, 12],
    ]);
    expect(sizeOptions(3)).toHaveLength(2);
  });
});

describe('phone', () => {
  it('formats while typing and converts to E.164', () => {
    expect(formatPhone('781')).toBe('(781');
    expect(formatPhone('781555')).toBe('(781) 555');
    expect(formatPhone('1 781 555 0123')).toBe('(781) 555-0123');
    expect(toE164('(781) 555-0123')).toBe('+17815550123');
    expect(toE164('555-0123')).toBeNull();
  });
});

describe('image size', () => {
  it('caps the longest side and never enlarges', () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3000, 4000, 1600)).toEqual({ width: 1200, height: 1600 });
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
});

describe('sanitize', () => {
  it('strips tags and control characters, trims and caps', () => {
    expect(sanitize('  <b>Jane</b>\u0007 Doe<  ', 100)).toBe('Jane Doe');
    expect(sanitize('abcdef', 3)).toBe('abc');
  });
});

describe('validation', () => {
  it('honors the lead time across a year boundary', () => {
    expect(minEventDate(today)).toBe('2027-01-02');
    const state = { ...initialState(), date: '2027-01-01', fulfillment: 'pickup' as const };
    expect(validateStep('event', state, today)).toEqual({ date: 'error.date' });
    expect(validateStep('event', { ...state, date: '2027-01-02' }, today)).toEqual({});
  });

  it('requires an address only for delivery', () => {
    const state = { ...initialState(), date: '2027-02-01', fulfillment: 'delivery' as const };
    expect(validateStep('event', state, today)).toEqual({ address: 'error.required' });
  });

  it('requires name, phone, email and the deposit box', () => {
    expect(Object.keys(validateStep('contact', initialState(), today))).toEqual([
      'fullName',
      'phone',
      'email',
      'deposit',
    ]);
  });

  it('skips the flavor step for anything but a custom cake', () => {
    expect(stepsFor('custom-cake')).toHaveLength(6);
    expect(stepsFor('specialty')).toHaveLength(5);
  });
});

describe('payload', () => {
  const context = {
    language: 'en' as const,
    now: today,
    pageUrl: 'https://preview.example/',
    photoCount: 0,
    t: translator(dictionaries.en),
  };

  it('fills only the object for the chosen order type', () => {
    const payload = buildPayload(
      { ...initialState(), orderType: 'custom-cake', cakeFlavor: 'red-velvet' },
      context,
    );
    expect(payload.customCake?.sizeInches).toEqual([8]);
    expect(payload.estimate).toEqual({ fromPrice: 95, currency: 'USD', isExamplePrice: true });
    expect(payload.labels.cakeFlavor).toBe('Red Velvet Cake');
    expect([payload.specialty, payload.miniPackage, payload.strawberries]).toEqual([
      null,
      null,
      null,
    ]);
  });

  it('uses her package price and gives no cake estimate', () => {
    const payload = buildPayload(
      { ...initialState(), orderType: 'mini-package', packageId: 'medium', miniItems: ['tarts'] },
      context,
    );
    expect(payload.miniPackage).toEqual({ package: 'medium', price: 230, items: ['tarts'] });
    expect(payload.estimate).toBeNull();
    expect(payload.servings).toBeNull();
  });
});

describe('submit', () => {
  it('sends nothing when the honeypot is filled', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    await submitOrder('https://example.test', {} as never, [], 'bot');
    expect(fetch).not.toHaveBeenCalled();
  });
});
