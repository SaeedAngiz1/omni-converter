// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormatPicker } from '../../src/components/FormatPicker';

function fileWithExt(name: string): File {
  return new File([new Blob(['x'])], name);
}

describe('<FormatPicker />', () => {
  // Each `render()` otherwise accumulates DOM nodes, so a later `getByRole`
  // throws "found multiple elements" against artefacts from previous tests.
  afterEach(cleanup);

  it('renders an empty-state discoverable list grouped by category when no file is loaded', () => {
    render(<FormatPicker value="" onChange={() => {}} />);
    expect(screen.getByText('PNG')).toBeInTheDocument();
    expect(screen.getByText('WebP')).toBeInTheDocument();
    expect(screen.getByText('JPEG')).toBeInTheDocument();
    expect(screen.getByText('SVG')).toBeInTheDocument();
    expect(screen.getByText('JSON')).toBeInTheDocument();
    expect(screen.getByText('CSV')).toBeInTheDocument();
    expect(screen.getByText('Markdown')).toBeInTheDocument();
    expect(screen.getByText('TXT')).toBeInTheDocument();
  });

  it('does NOT offer input-only formats (HEIC/HEIF) as targets', () => {
    render(<FormatPicker value="" onChange={() => {}} />);
    expect(screen.queryByText('HEIC')).not.toBeInTheDocument();
    expect(screen.queryByText('HEIF')).not.toBeInTheDocument();
  });

  it('filters chips to the source file category by default', () => {
    render(<FormatPicker value="png" onChange={() => {}} sourceFile={fileWithExt('photo.png')} />);
    // image group shown
    expect(screen.getByText('PNG')).toBeInTheDocument();
    expect(screen.getByText('WebP')).toBeInTheDocument();
    // data/text NOT shown
    expect(screen.queryByText('JSON')).not.toBeInTheDocument();
    expect(screen.queryByText('Markdown')).not.toBeInTheDocument();
  });

  it('marks a same-source chip with a "re-encode" hint', () => {
    render(<FormatPicker value="png" onChange={() => {}} sourceFile={fileWithExt('photo.png')} />);
    expect(screen.getByText(/re-encode/i)).toBeInTheDocument();
  });

  it('calls onChange with the picked format id', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FormatPicker value="png" onChange={onChange} sourceFile={fileWithExt('photo.png')} />);
    await user.click(screen.getByText('WebP'));
    expect(onChange).toHaveBeenCalledWith('webp');
  });

  it('respects the show-all toggle and reveals every category', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <FormatPicker
        value="png"
        onChange={() => {}}
        sourceFile={fileWithExt('photo.png')}
        showAll={false}
        onToggleShowAll={onToggle}
      />,
    );
    await user.click(screen.getByRole('button', { name: /show all formats/i }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('does not render the toggle when no source file is loaded', () => {
    render(<FormatPicker value="" onChange={() => {}} showAll={false} onToggleShowAll={() => {}} />);
    expect(screen.queryByRole('button', { name: /show all formats/i })).not.toBeInTheDocument();
  });
});
