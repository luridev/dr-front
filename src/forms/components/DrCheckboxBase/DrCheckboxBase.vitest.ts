import { describe, expect, it } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import DrCheckboxBase from '@/forms/components/DrCheckboxBase/DrCheckboxBase.vue';

describe('DrCheckboxBase SSR', () => {
  it('keeps the consumer class while preventing focus and duplicate semantics', async () => {
    const html = await renderToString(createSSRApp(() => h(DrCheckboxBase, {
      class: 'SelectionMarker',
      role: 'checkbox',
      tabindex: 0,
      'aria-label': 'Select',
      'aria-hidden': false,
    })));

    expect(html).toContain('SelectionMarker');
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toMatch(/<(?:input|button)\b| (?:role|tabindex|aria-label)=/);
    expect(html).not.toContain('DrCheckboxBase_indeterminate');
  });
});
