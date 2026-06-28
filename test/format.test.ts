import { describe, it, expect } from 'vitest';
import { formatFileSize, getFileExtension, getBaseName, changeExtension } from '../src/utils/format';

describe('formatFileSize', () => {
  it('returns 0 B for 0 or negative', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(-1)).toBe('0 B');
  });
  it('formats bytes correctly', () => {
    expect(formatFileSize(500)).toBe('500 B');
    expect(formatFileSize(1024)).toBe('1.0 KB');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(1024 * 1024)).toBe('1.0 MB');
    expect(formatFileSize(2.5 * 1024 * 1024)).toBe('2.5 MB');
  });
  it('caps at TB and never throws', () => {
    expect(formatFileSize(1024 ** 5)).toMatch(/TB$/);
  });
  it('handles NaN safely', () => {
    expect(formatFileSize(NaN)).toBe('0 B');
  });
});

describe('getFileExtension', () => {
  it('returns lowercase extension without dot', () => {
    expect(getFileExtension('photo.PNG')).toBe('png');
    expect(getFileExtension('archive.tar.gz')).toBe('gz');
  });
  it('returns empty string for files without extension', () => {
    expect(getFileExtension('README')).toBe('');
    expect(getFileExtension('archive.')).toBe('');
  });
  it('handles leading-dot files like .gitignore', () => {
    // leading-dot files have no extension in our scheme
    expect(getFileExtension('.gitignore')).toBe('');
  });
});

describe('getBaseName', () => {
  it('returns filename without final extension', () => {
    expect(getBaseName('photo.png')).toBe('photo');
    expect(getBaseName('archive.tar.gz')).toBe('archive.tar');
  });
  it('keeps leading-dot filenames intact', () => {
    expect(getBaseName('.gitignore')).toBe('.gitignore');
  });
  it('returns input unchanged when no extension', () => {
    expect(getBaseName('README')).toBe('README');
  });
});

describe('changeExtension', () => {
  it('replaces extension leaving base intact', () => {
    expect(changeExtension('photo.png', 'jpg')).toBe('photo.jpg');
    expect(changeExtension('data.csv', 'json')).toBe('data.json');
    expect(changeExtension('archive.tar.gz', 'bz2')).toBe('archive.tar.bz2');
  });
  it('appends extension to filename without one', () => {
    expect(changeExtension('README', 'md')).toBe('README.md');
  });
});
