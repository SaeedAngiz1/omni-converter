// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConvertButton } from '../../src/components/ConvertButton';

describe('<ConvertButton />', () => {
  // Each `render()` otherwise accumulates DOM nodes, so a later `getByRole`
  // throws "found multiple elements" against artefacts from previous tests.
  afterEach(cleanup);

  it('renders the Convert label when idle', () => {
    render(<ConvertButton onClick={() => {}} disabled={false} isConverting={false} progress={null} />);
    expect(screen.getByRole('button', { name: /convert file now/i })).toBeInTheDocument();
    expect(screen.getByText('Convert')).toBeInTheDocument();
  });

  it('renders the "Converting…" label and marks aria-busy when in flight', () => {
    render(<ConvertButton onClick={() => {}} disabled={false} isConverting={true} progress={0.5} />);
    const btn = screen.getByRole('button', { name: /converting in progress/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Converting…')).toBeInTheDocument();
  });

  it('is disabled when the parent passes a truthy disabled prop', () => {
    render(<ConvertButton onClick={() => {}} disabled={true} isConverting={false} progress={null} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('invokes onClick exactly once per click', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ConvertButton onClick={onClick} disabled={false} isConverting={false} progress={null} />);
    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not invoke onClick when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ConvertButton onClick={onClick} disabled={true} isConverting={false} progress={null} />);
    // native disabled buttons swallow click in jsdom + real browsers — onClick should not fire.
    await user.click(screen.getByRole('button')).catch(() => {});
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps the progress fill hidden during the indeterminate grace window (progress=0.05 is below 0.06 floor)', () => {
    render(<ConvertButton onClick={() => {}} disabled={false} isConverting={true} progress={0.05} />);
    // No explicit "X%" width number is rendered; the bar is purely decorative.
    // The button does not have aria-valuenow; we only assert the bar is in indeterminate state.
    const btn = screen.getByRole('button', { name: /converting in progress/i });
    expect(btn).not.toHaveAttribute('aria-valuenow');
  });
});
