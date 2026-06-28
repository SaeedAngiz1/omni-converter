/**
 * Built-in sample assets. These let a first-time visitor experience a full
 * conversion immediately, without needing to find or download a file. Each
 * sample is generated client-side, so nothing is fetched from the network.
 */

const SAMPLE_CSV = [
  'name,role,joined',
  'Avery Chen,Designer,2021',
  'Jordan Patel,Engineer,2019',
  'Riley Nakamura,PM,2022',
  'Casey Brooks,Engineer,2020',
].join('\n');

const SAMPLE_JSON = JSON.stringify(
  [
    {
      id: 1,
      title: 'Ship Omni Converter v1',
      status: 'done',
      owner: 'Mohammad Saeed Angiz',
    },
    { id: 2, title: 'Add JPG ↔ WebP shortcode', status: 'in-progress', owner: 'MSA' },
    { id: 3, title: 'Privacy page copy', status: 'todo', owner: 'MSA' },
  ],
  null,
  2,
);

const SAMPLE_MARKDOWN = [
  '# Hello, Omni Converter',
  '',
  'A small **markdown** sample for trying the *Markdown ⇄ Plain Text* conversion.',
  '',
  '- Convert lists, headings, and links.',
  '- Markdown to plain text strips formatting.',
  '- Plain text to markdown round-trips are clean.',
  '',
  '> Files never leave your device.',
  '',
].join('\n');

const SAMPLE_TXT =
  'Omni Converter is a private client-side format converter.\n' +
  'Drop a file, choose a format, hit convert.\n' +
  'No upload, no tracking, no signup.';

/**
 * Generate a 320x180 PNG sample (gradient + brand mark) entirely in the browser.
 * Used for image-format conversions so visitors don't have to round-trip to
 * another tool just to try the page.
 */
export async function generateSampleImage(slug: string): Promise<File> {
  if (typeof document === 'undefined') {
    throw new Error('Sample image generation requires a browser environment.');
  }
  const w = 640;
  const h = 360;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');

  // Background: subtle radial-gradient from warm to cool
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#fde68a');
  grad.addColorStop(0.5, '#f5f5f4');
  grad.addColorStop(1, '#a8a29e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Decorative dot grid
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y < h; y += 18) {
    for (let x = 0; x < w; x += 18) {
      ctx.beginPath();
      ctx.arc(x, y, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Brand wordmark
  ctx.fillStyle = '#1c1917';
  ctx.font = '600 56px Inter, system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Omni Converter', 36, h / 2 - 14);

  ctx.fillStyle = '#57534e';
  ctx.font = '400 18px Inter, system-ui, sans-serif';
  ctx.fillText('A tiny sample — ' + slug, 36, h / 2 + 30);

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Sample encode failed.'))),
      'image/png',
    ),
  );
  return new File([blob], 'sample-' + slug + '.png', { type: 'image/png' });
}

export interface SampleAsset {
  /** Suggested target format id to auto-select with this sample. */
  suggestedTargetId: string | null;
  /** Loads the actual File for the user. */
  load: () => Promise<File>;
  label: string;
  description: string;
}

export const SAMPLES: SampleAsset[] = [
  {
    label: 'Sample image',
    description: 'PNG — try WebP or JPEG',
    suggestedTargetId: 'webp',
    load: () => generateSampleImage('png'),
  },
  {
    label: 'CSV',
    description: 'rows of names — try JSON',
    suggestedTargetId: 'json',
    load: async () => new File([SAMPLE_CSV], 'sample.csv', { type: 'text/csv' }),
  },
  {
    label: 'JSON',
    description: 'task list — try CSV',
    suggestedTargetId: 'csv',
    load: async () => new File([SAMPLE_JSON], 'sample.json', { type: 'application/json' }),
  },
  {
    label: 'Markdown',
    description: 'headings + lists — try TXT',
    suggestedTargetId: 'txt',
    load: async () => new File([SAMPLE_MARKDOWN], 'sample.md', { type: 'text/markdown' }),
  },
  {
    label: 'Plain text',
    description: 'a short paragraph — try Markdown',
    suggestedTargetId: 'md',
    load: async () => new File([SAMPLE_TXT], 'sample.txt', { type: 'text/plain' }),
  },
];
