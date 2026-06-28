import { describe, it, expect } from 'vitest';
import { suggestTargetFormat, findFormat, DEFAULT_IMAGE_QUALITY } from '../src/utils/convert';

describe('suggestTargetFormat', () => {
  it('suggests an alternative format of the same type', () => {
    // Default PNG target became WebP (smaller, supports alpha) over the older
    // JPEG default — the suggestion is still the first non-self alternative.
    expect(suggestTargetFormat('photo.png')).toBe('webp');
    expect(suggestTargetFormat('photo.jpg')).toBe('png');
    expect(suggestTargetFormat('photo.webp')).toMatch(/png|jpeg/);
    expect(suggestTargetFormat('data.json')).toBe('csv');
    expect(suggestTargetFormat('data.csv')).toBe('json');
  });

  it('returns null for unsupported extensions', () => {
    expect(suggestTargetFormat('document.pdf')).toBeNull();
    expect(suggestTargetFormat('archive.zip')).toBeNull(); // archives have no auto-target
    expect(suggestTargetFormat('README')).toBeNull();
    expect(suggestTargetFormat('.gitignore')).toBeNull();
  });

  it('regression: uses the fileName parameter (not undefined `file`)', () => {
    // This test would have caught the original bug where the implementation
    // referenced an undefined `file` variable instead of the `fileName` arg.
    expect(() => suggestTargetFormat('photo.png')).not.toThrow();
    expect(suggestTargetFormat('photo.png')).toBeTruthy();
  });

  it('preserves the original bug surface - fix should be transparent to callers', () => {
    // Ensure the function signature still accepts a string and returns string|null
    const result: string | null = suggestTargetFormat('photo.png');
    expect(typeof result === 'string' || result === null).toBe(true);
  });
});

describe('findFormat', () => {
  it('finds formats by id', () => {
    expect(findFormat('png')).toBeDefined();
    expect(findFormat('jpeg')?.extension).toBe('jpg');
    expect(findFormat('json')?.type).toBe('data');
  });

  it('returns undefined for unknown ids', () => {
    expect(findFormat('unknown')).toBeUndefined();
    expect(findFormat('')).toBeUndefined();
  });
});

describe('DEFAULT_IMAGE_QUALITY', () => {
  it('is a number in (0, 1]', () => {
    expect(typeof DEFAULT_IMAGE_QUALITY).toBe('number');
    expect(DEFAULT_IMAGE_QUALITY).toBeGreaterThan(0);
    expect(DEFAULT_IMAGE_QUALITY).toBeLessThanOrEqual(1);
  });
});
