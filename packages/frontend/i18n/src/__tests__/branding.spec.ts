import { describe, expect, test } from 'vitest';

import { applyBrandName } from '../branding';

describe('applyBrandName', () => {
  const brand = (value: string, key = 'key') =>
    (applyBrandName({ [key]: value }, 'Acme $& Notes') as any)[key];

  test('replaces the product name', () => {
    expect(brand('Sign in to AFFiNE')).toBe('Sign in to Acme $& Notes');
    expect(brand('Enable AFFiNE Sync')).toBe('Enable Acme $& Notes Sync');
    expect(brand('Sync with AFFiNE Cloud')).toBe('Sync with Acme $& Notes');
    expect(brand('AFFiNE AI')).toBe('Acme $& Notes AI');
  });

  test('keeps names of AFFiNE plans and apps', () => {
    for (const text of [
      'AFFiNE Pro',
      'an AFFiNE Team subscription',
      'Hosted by AFFiNE.Pro',
      'in the AFFiNE desktop app',
      'Download the AFFiNE Client',
      'import a .affine file from https://affine.pro',
    ]) {
      expect(brand(text)).toBe(text);
    }
  });

  test('keeps legal and about texts', () => {
    const text = 'About AFFiNE';
    expect(brand(text, 'com.affine.aboutAFFiNE.title')).toBe(text);
    expect(brand(text, 'com.affine.auth.sign.message')).toBe(text);
    expect(brand(text, 'com.affine.payment.title')).toBe(text);
  });

  test('returns the resource untouched without a custom name', () => {
    const resource = { key: 'Sign in to AFFiNE' };
    expect(applyBrandName(resource, '')).toBe(resource);
  });
});
