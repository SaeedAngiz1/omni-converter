import { describe, it, expect } from 'vitest';
import { csvToJson, jsonToCsv } from '../src/utils/csv';

describe('csvToJson', () => {
  it('parses simple CSV with headers', () => {
    const csv = 'name,age\nAlice,30\nBob,25';
    expect(csvToJson(csv)).toBe(JSON.stringify([
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' },
    ], null, 2));
  });

  it('skips empty lines', () => {
    const csv = 'name,age\nAlice,30\n\n\nBob,25\n';
    expect(csvToJson(csv)).toBe(JSON.stringify([
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' },
    ], null, 2));
  });

  it('trims whitespace around headers', () => {
    const csv = ' name , age \n Alice , 30 ';
    expect(csvToJson(csv)).toBe(JSON.stringify([
      { name: 'Alice', age: '30' },
    ], null, 2));
  });

  it('throws on empty content', () => {
    expect(() => csvToJson('')).toThrow(/empty/i);
    expect(() => csvToJson('   \n  ')).toThrow(/empty/i);
  });
});

describe('jsonToCsv', () => {
  it('converts a JSON array of objects to CSV with header', () => {
    const json = JSON.stringify([
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
    ]);
    const out = jsonToCsv(json);
    expect(out).toMatch(/name/);
    expect(out).toMatch(/age/);
    expect(out).toMatch(/Alice/);
    expect(out).toMatch(/30/);
  });

  it('wraps a single object in an array', () => {
    const out = jsonToCsv(JSON.stringify({ name: 'Alice', age: 30 }));
    expect(out).toMatch(/Alice/);
  });

  it('throws on invalid JSON', () => {
    expect(() => jsonToCsv('{not json')).toThrow(/Invalid JSON/i);
  });

  it('throws on empty content', () => {
    expect(() => jsonToCsv('')).toThrow(/empty/i);
  });

  it('throws when root is a primitive (not object/array)', () => {
    expect(() => jsonToCsv('"just a string"')).toThrow(/object or array/i);
    expect(() => jsonToCsv('42')).toThrow(/object or array/i);
  });

  it('throws on empty array', () => {
    expect(() => jsonToCsv('[]')).toThrow(/empty/i);
  });
});
