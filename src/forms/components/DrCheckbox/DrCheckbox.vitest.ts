import { describe, expect, it, vi } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import DrCheckbox from '@/forms/components/DrCheckbox/DrCheckbox.vue';

describe('DrCheckbox SSR', () => {
  it.each([false, true])('renders a mixed indicator with checked=%s before hydration', async (modelValue) => {
    const update = vi.fn();

    const html = await renderToString(createSSRApp(() => h(DrCheckbox, {
      modelValue,
      indeterminate: true,
      class: 'ConsentField',
      'onUpdate:modelValue': update,
    })));

    const input = /<input\b[^>]*>/.exec(html)?.[0] ?? '';
    const wrapper = /class="[^"]*\bDrCheckbox__wrapper\b[^"]*"/.exec(html)?.[0];

    expect(wrapper).toContain('ConsentField');
    expect(input).toContain('type="checkbox"');
    expect(/\schecked[\s=>]/.test(input)).toBe(modelValue);
    expect(input).not.toMatch(/ (?:\.?indeterminate|aria-checked)[\s=>]/);
    expect(html).toContain('DrCheckboxBase_indeterminate');
    expect(update).not.toHaveBeenCalled();
  });
});
