import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { business } from '../../src/config/business';
import * as menu from '../../src/config/menu';
import { photos } from '../../src/config/photos';
import { packagePricing } from '../../src/config/pricing';
import { servingsBySize } from '../../src/config/servings';
import { en } from '../../src/i18n/en';

describe('business', () => {
  it('has no invented contact details', () => {
    const { phone, email, location } = business;
    expect([phone, email, location]).toEqual(['', '', '']);
  });

  it('has her confirmed Instagram', () => {
    expect(business.instagramHandle).toBe('@angeliic.pastry');
    expect(business.instagramUrl).toBe('https://www.instagram.com/angeliic.pastry/');
  });
});

describe('menu', () => {
  it('has copy for every ID', () => {
    const keys = [
      ...menu.cakeFlavors.flatMap((id) => [`flavor.${id}.name`, `flavor.${id}.description`]),
      ...menu.specialties.map((id) => `specialty.${id}.name`),
      ...menu.specialtiesWithNote.map((id) => `specialty.${id}.note`),
      ...menu.fillings.map((id) => `filling.${id}`),
      ...menu.frostings.map((id) => `frosting.${id}`),
      ...menu.sizes.map((id) => `size.${id}`),
      ...menu.moreFlavors.map((id) => `more.${id}`),
      ...menu.miniDesserts.map((id) => `mini.${id}`),
      ...menu.packages.map((id) => `package.${id}`),
      ...menu.strawberryFlavors.map((id) => `strawberry.${id}`),
      ...menu.customerFields.map((id) => `order.customer.${id}`),
      ...menu.eventFields.map((id) => `order.event.${id}`),
      ...menu.paymentTerms.map((id) => `order.payment.${id}`),
    ];
    expect(keys.filter((key) => !(key in en))).toEqual([]);
  });

  it('keeps her package prices', () => {
    expect(packagePricing).toEqual({
      small: { pieces: 50, price: 120 },
      medium: { pieces: 100, price: 230 },
      large: { pieces: 150, price: 335 },
    });
  });

  it('has servings for every size', () => {
    expect(Object.keys(servingsBySize).map(Number)).toEqual([...menu.sizes]);
  });
});

describe('photos', () => {
  it('points at real files, all flagged as placeholders', () => {
    for (const photo of Object.values(photos)) {
      expect(existsSync(`src/assets/photos/${photo.file}`), photo.file).toBe(true);
      expect(photo.placeholder).toBe(true);
      expect(photo.source).toBe('generated placeholder');
    }
  });
});
