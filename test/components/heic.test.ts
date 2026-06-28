// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';

const decodeMock = vi.fn();
vi.mock('heic2any', () => ({
  default: (...args: unknown[]) => decodeMock(...args),
}));

import { decodeHeicIfNeeded, ConversionError } from '../../src/utils/convert';

beforeEach(() => {
  decodeMock.mockReset();
});

function heicFile(name = 'IMG_1234.heic'): File {
  return new File([new Uint8Array([0x00, 0x00, 0x00])], name, { type: 'image/heic' });
}

describe('decodeHeicIfNeeded', () => {
  it('returns the original file unchanged for non-HEIC inputs (no heic2any call)', async () => {
    const png = new File([new Blob(['x'])], 'photo.png', { type: 'image/png' });
    const out = await decodeHeicIfNeeded(png, 'png');
    expect(out).toBe(png);
    expect(decodeMock).not.toHaveBeenCalled();
  });

  it('returns the original file unchanged for HEIF inputs without invoking heic2any when the extension is not heic/heif', async () => {
    const other = new File([new Blob(['x'])], 'photo.jpg', { type: 'image/jpeg' });
    const out = await decodeHeicIfNeeded(other, 'jpg');
    expect(out).toBe(other);
    expect(decodeMock).not.toHaveBeenCalled();
  });

  it('lazy-loads heic2any for HEIC inputs and renames the decoded output to .png', async () => {
    const pngBlob = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], { type: 'image/png' });
    decodeMock.mockResolvedValueOnce(pngBlob);

    const out = await decodeHeicIfNeeded(heicFile('apple.heic'), 'heic');

    expect(decodeMock).toHaveBeenCalledTimes(1);
    expect(decodeMock.mock.calls[0][0]).toMatchObject({ toType: 'image/png' });
    expect(out.name).toBe('apple.png');
    expect(out.type).toBe('image/png');
  });

  it('also handles HEIF extension and case-insensitive variants', async () => {
    decodeMock.mockResolvedValueOnce(new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], { type: 'image/png' }));
    const out = await decodeHeicIfNeeded(heicFile('shot.HEIF'), 'heif');
    expect(out.name).toBe('shot.png');
  });

  it('reports monotonic progress across the decode phases and never goes backward', async () => {
    decodeMock.mockResolvedValueOnce(new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], { type: 'image/png' }));
    const calls: number[] = [];
    await decodeHeicIfNeeded(heicFile(), 'heic', (f) => calls.push(f));
    expect(calls.length).toBeGreaterThanOrEqual(3);
    for (let i = 1; i < calls.length; i++) {
      expect(calls[i]).toBeGreaterThanOrEqual(calls[i - 1]);
    }
    expect(calls[0]).toBeLessThanOrEqual(0.05);
    expect(calls[calls.length - 1]).toBeGreaterThanOrEqual(0.5);
  });

  it('surfaces HEIC_DECODE_FAILED when heic2any rejects', async () => {
    decodeMock.mockRejectedValueOnce(new Error('decoder exploded'));
    try {
      await decodeHeicIfNeeded(heicFile(), 'heic');
      throw new Error('should not reach here');
    } catch (err) {
      expect(err).toBeInstanceOf(ConversionError);
      expect((err as ConversionError).code).toBe('HEIC_DECODE_FAILED');
    }
  });
});
