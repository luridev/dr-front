import { describe, expect, it } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import DrProgress from '@/feedback/components/DrProgress/DrProgress.vue';
import type { DrProgressProps } from '@/feedback/components/DrProgress/types';

function renderProgress(range: Pick<DrProgressProps, 'max' | 'value'>) {
  return renderToString(createSSRApp(() => h(DrProgress, {
    ...range,
    aria: { ariaLabel: 'File transfer' },
    class: 'TransferProgress',
  })));
}

describe('DrProgress SSR', () => {
  it('renders a named, indeterminate native progress bar by default', async () => {
    const html = await renderProgress({});

    expect(html).toMatch(/^<progress\b/);
    expect(html).toContain('aria-label="File transfer"');
    expect(html).toContain('TransferProgress');
    expect(html).toContain('max="100"');
    expect(html).not.toMatch(/ (?:value|role|tabindex|aria-live|aria-busy|aria-value\w+)=/);
  });

  it.each([
    [0, 100, 0],
    [1.25, 2.5, 1.25],
    [-1, 10, 0],
    [11, 10, 10],
  ])('renders value %s with max %s as %s', async (value, max, expected) => {
    const html = await renderProgress({ value, max });

    expect(html).toContain(`value="${expected}"`);
    expect(html).toContain(`max="${max}"`);
  });

  it.each([NaN, Infinity, -Infinity])('omits a non-finite value %s', async (value) => {
    const html = await renderProgress({ value });

    expect(html).not.toContain(' value=');
  });

  it.each([0, -1, NaN, Infinity, -Infinity])('renders an invalid maximum %s as indeterminate', async (max) => {
    const html = await renderProgress({ max, value: 1 });

    expect(html).not.toContain(' value=');
    expect(html).not.toContain(' max=');
  });
});
