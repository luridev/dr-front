import { describe, expect, it } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import DrResizeHandle from '@/layout/components/DrResizeHandle/DrResizeHandle.vue';

describe('DrResizeHandle SSR', () => {
  it.each([[20, 80], [125.5, 125.5], [500, 300]])('renders the accessible size for %s before hydration', async (value, size) => {
    const html = await renderToString(createSSRApp(() => h(DrResizeHandle, {
      aria: { ariaLabel: 'Panel width', ariaControls: 'panel' },
      min: 80,
      max: 300,
      value,
    })));

    expect(html).toContain('role="separator"');
    expect(html).toContain('aria-label="Panel width"');
    expect(html).toContain('aria-controls="panel"');
    expect(html).toContain('aria-orientation="vertical"');
    expect(html).toContain('aria-valuemin="80"');
    expect(html).toContain('aria-valuemax="300"');
    expect(html).toContain(`aria-valuenow="${size}"`);
  });
});
