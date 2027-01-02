import { expect, test } from '~/tests/playwright/fixtures';

const story = 'overlays/components/DrDropdown/DrDropdownLifecycle/DrDropdownLifecycle';

test.describe('DrDropdown positioning', () => {
  test('the panel stays aligned with its anchor under root CSS zoom', async ({ mount, page }) => {
    await page.setViewportSize({ width: 1100, height: 780 });
    const root = await mount(story, { width: 'anchor' });
    const frame = root.getByTestId('anchor');
    const panel = page.getByRole('dialog', { name: 'Details' });

    await page.addStyleTag({ content: 'html { zoom: 2; }' });

    await frame.evaluate((element) => {
      Object.assign(element.style, { position: 'absolute', top: '64px', left: '40px', width: '220px' });
    });

    await root.getByRole('button', { name: 'Open panel' }).click();
    await expect(panel).toBeVisible();

    const anchor = await frame.evaluate((element) => {
      const { left, right, bottom, height } = element.getBoundingClientRect();

      return { left, right, bottom, height };
    });

    const bounds = await panel.evaluate((element) => {
      const { left, right, top } = element.getBoundingClientRect();

      return { left, right, top };
    });

    // Rounding to a CSS pixel before 2x zoom can move an edge by one viewport pixel.
    expect(Math.abs(bounds.left - anchor.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(bounds.right - anchor.right)).toBeLessThanOrEqual(1);
    expect(bounds.top).toBeGreaterThanOrEqual(anchor.bottom);
    expect(bounds.top - anchor.bottom).toBeLessThan(anchor.height);
  });

  test('RTL, clipping, resizing the anchor and growing content', async ({ mount, page }) => {
    await page.setViewportSize({ width: 900, height: 720 });
    const root = await mount(story, { rtl: true, width: 240 });
    const frame = root.getByTestId('anchor');
    const panel = page.getByRole('dialog', { name: 'Details' });

    await frame.evaluate((element) => {
      Object.assign(element.style, { position: 'absolute', top: '240px', left: '100px', width: '396px' });
    });

    await root.getByRole('button', { name: 'Open panel' }).click();
    await expect(panel).toBeVisible();
    await expect(panel).toHaveCSS('direction', 'rtl');
    await expect(panel).toHaveCSS('width', '240px');
    await expect.poll(() => panel.evaluate((element) => element.getBoundingClientRect().right)).toBeCloseTo(496, 0);
    await expect.poll(() => panel.evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThan(240);

    await root.update({ rtl: true, width: 'anchor' });
    await expect(panel).toHaveCSS('width', '396px');

    await frame.evaluate((element) => {
      element.style.width = '344px';
    });

    await expect(panel).toHaveCSS('width', '344px');
    await page.setViewportSize({ width: 900, height: 300 });
    await expect.poll(() => panel.evaluate((element) => element.getBoundingClientRect().bottom)).toBeLessThan(240);
    await root.update({ rtl: true, width: 'anchor', tall: true });
    await expect(panel).toBeInViewport({ ratio: 1 });
    await expect.poll(() => panel.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
    await root.update({ rtl: true, width: 'anchor' });
    await expect.poll(() => panel.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(false);
  });

  test('the panel follows a nested scroller and disappears when the anchor is clipped', async ({ mount, page }) => {
    const root = await mount(story);
    const frame = root.getByTestId('anchor');
    const panel = page.getByRole('dialog', { name: 'Details' });

    await frame.evaluate((element) => {
      const scroller = element.parentElement;

      if (scroller != null) {
        Object.assign(scroller.style, { height: '116px', overflow: 'auto' });
        const spacer = document.createElement('div');
        spacer.style.minHeight = '400px';
        scroller.append(spacer);
      }
    });

    await root.getByRole('button', { name: 'Open panel' }).click();
    await expect(panel).toBeVisible();
    const top = await panel.evaluate((element) => element.getBoundingClientRect().top);
    await frame.evaluate((element) => element.parentElement?.scrollBy(0, 10));
    await expect.poll(() => panel.evaluate((element) => element.getBoundingClientRect().top)).toBeCloseTo(top - 10, 0);
    await frame.evaluate((element) => element.parentElement?.scrollBy(0, 150));
    await expect(panel).toHaveCount(0);
  });
});
