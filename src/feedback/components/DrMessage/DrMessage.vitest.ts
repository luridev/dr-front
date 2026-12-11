import { describe, expect, it } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import DrMessage from '@/feedback/components/DrMessage/DrMessage.vue';
import type { DrMessageProps } from '@/feedback/components/DrMessage/types';

function renderMessage(props: DrMessageProps) {
  return renderToString(createSSRApp(() => h(DrMessage, props)));
}

describe('DrMessage SSR', () => {
  it('defaults to static info at the start and preserves the consumer class', async () => {
    const html = await renderToString(createSSRApp(() => h(DrMessage, {
      class: 'ResultDescription',
      message: 'Select a file',
    })));

    expect(html).toContain('DrMessage_variant_info');
    expect(html).toContain('DrMessage_align_start');
    expect(html).toContain('ResultDescription');
    expect(html).toContain('Select a file');
    expect(html).not.toContain('DrMessage__title');
    expect(html).not.toContain('DrMessage__note');
    expect(html).not.toMatch(/ (?:role|aria-[\w-]+)=/);
  });

  describe.each(['info', 'success', 'warning', 'error'] as const)('variant %s', (variant) => {
    it.each([undefined, 'status', 'alert'] as const)('respects only the requested role %s', async (role) => {
      const html = await renderMessage({ variant, message: 'Details', aria: { role } });

      expect(html).toContain(`DrMessage_variant_${variant}`);
      expect(html).not.toMatch(/ aria-(?:live|atomic|relevant|busy)=/);
      expect(/ role="([^"]*)"/.exec(html)?.[1]).toBe(role);
    });
  });

  it('renders a title without leaving space for a blank note', async () => {
    const html = await renderMessage({ align: 'center', title: 'Title', message: 'Details', note: ' ' });

    expect(html).toContain('DrMessage_align_center');
    expect(html).toContain('Title');
    expect(html).not.toContain('DrMessage__note');
  });

  it('renders a note without leaving space for a blank title', async () => {
    const html = await renderMessage({ title: ' ', message: 'Details', note: 'Next step' });

    expect(html).not.toContain('DrMessage__title');
    expect(html).toContain('Next step');
  });
});
