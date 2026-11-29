import { describe, expect, it } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import DrTabPanel from '@/navigation/tabs/components/DrTabPanel/DrTabPanel.vue';
import DrTabSwitcher from '@/navigation/tabs/components/DrTabSwitcher/DrTabSwitcher.vue';

function renderTabs(items: ReadonlyArray<string>) {
  return renderToString(createSSRApp(() => h(DrTabSwitcher<string>, {
    id: 'sections',
    items,
    modelValue: 'B',
    aria: { ariaLabel: 'Sections' },
  }, { item: ({ item }: { item: string }) => item })));
}

describe('DrTabSwitcher SSR', () => {
  it('keeps distinct ID references between tabs and panels for whitespace and percent signs', async () => {
    const keys = [
      ['A B', 'A%20B'], ['A%20B', 'A%2520B'], ['A\tB', 'A%09B'], ['A\nB', 'A%0AB'],
      ['A\fB', 'A%0CB'], ['A\rB', 'A%0DB'], ['Обычный', 'Обычный'],
    ] as const;

    const items = keys.map(([key]) => key);
    const tabs = await renderTabs(items);
    const reversed = await renderTabs(items.toReversed());

    for (const [item, encoded] of keys) {
      const tabId = `sections-tab-${encoded}`;
      const panelId = `sections-panel-${encoded}`;

      const panel = await renderToString(createSSRApp(() => h(DrTabPanel<string>, {
        switcherId: 'sections', panelId: item, current: item,
      })));

      for (const markup of [tabs, reversed]) {
        const buttons = markup.match(/<button\b[^>]*>/gu) ?? [];
        const tab = buttons.find((button) => button.includes(`id="${tabId}"`));
        expect(tab).toContain(`aria-controls="${panelId}"`);
      }

      expect(panel).toContain(`id="${panelId}"`);
      expect(panel).toContain(`aria-labelledby="${tabId}"`);
    }
  });

  it('renders the same tabs, selection and roving tabindex for dense and sparse arrays', async () => {
    const sparse = new Array<string>(6);

    sparse[1] = 'A';
    sparse[4] = 'B';

    const denseMarkup = await renderTabs(['A', 'B']);
    const sparseMarkup = await renderTabs(sparse);

    expect(denseMarkup.match(/role="tab"/gu)).toHaveLength(2);
    expect(denseMarkup).toMatch(/id="sections-tab-A"[^>]*aria-selected="false"[^>]*tabindex="-1"/u);
    expect(denseMarkup).toMatch(/id="sections-tab-B"[^>]*aria-selected="true"[^>]*tabindex="0"/u);
    expect(sparseMarkup).toBe(denseMarkup);
  });
});
