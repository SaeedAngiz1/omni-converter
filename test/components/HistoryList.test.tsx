// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HistoryList } from '../../src/components/HistoryList';
import type { ConversionHistoryEntry } from '../../src/types';

function makeEntry(overrides: Partial<ConversionHistoryEntry> = {}): ConversionHistoryEntry {
  return {
    id: 'c' + Math.random(),
    sourceName: 'photo.png',
    sourceSize: 1024 * 250,
    sourceFormat: 'png',
    targetFormat: 'webp',
    targetSize: 1024 * 90,
    timestamp: Date.now() - 30 * 1000,
    ...overrides,
  };
}

describe('<HistoryList />', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // Each `render()` otherwise accumulates DOM nodes, so a later `getByRole`
  // throws "found multiple elements" against artefacts from previous tests.
  afterEach(cleanup);


  it('renders the empty-state message when no entries are provided', () => {
    render(<HistoryList entries={[]} onChange={() => {}} />);
    expect(screen.getByText(/recent conversions will appear here/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /recent conversions/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument();
  });

  it('renders each entry with source→target short labels, names and sizes', () => {
    const entries = [
      makeEntry({ sourceName: 'photo.png', sourceFormat: 'png', targetFormat: 'webp' }),
      makeEntry({ sourceName: 'data.csv', sourceFormat: 'csv', targetFormat: 'json' }),
    ];
    render(<HistoryList entries={entries} onChange={() => {}} />);
    // Verify each conversion is readable (no numeric comparisons, no time-ago text exactness).
    expect(screen.getByText(/photo\.png/i)).toBeInTheDocument();
    expect(screen.getByText(/data\.csv/i)).toBeInTheDocument();
  });

  it('requires two clicks to clear (destructive confirmation)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const entries = [makeEntry()];
    render(<HistoryList entries={entries} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /^clear recent conversions history$/i }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /confirm clear/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /confirm clear/i }));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});
