import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator, Page } from '@playwright/test';

const story = 'layout/components/DrResizeHandle/DrResizeHandleGallery';

async function startDrag(page: Page, handle: Locator) {
  const box = await handle.boundingBox();

  if (box === null) {
    throw new Error('Missing resize handle');
  }

  const x = Math.floor(box.x + box.width / 2);
  const y = Math.floor(box.y + box.height / 2);
  await page.mouse.move(x, y);
  await page.mouse.down();

  return (dx: number, dy: number) => page.mouse.move(x + dx, y + dy);
}

test.describe('DrResizeHandle', () => {
  test('previews outside the handle, clamps both limits and commits only once', async ({ mount, page }) => {
    const root = await mount(story);
    const handle = root.getByRole('separator', { name: 'Navigation' });
    const output = root.getByRole('status', { name: 'Navigation' });
    const move = await startDrag(page, handle);

    await move(100, 0);
    await expect(handle).toHaveAttribute('aria-valuenow', '180');
    await move(-90, 0);
    await expect(handle).toHaveAttribute('aria-valuenow', '72');
    await move(24, 0);
    await expect(handle).toHaveAttribute('aria-valuenow', '144');
    await expect.poll(() => root.locator('#navigation').evaluate((el) => el.getBoundingClientRect().width)).toBe(144);
    await expect(output).toHaveText(/120\D+0$/);

    await handle.dispatchEvent('pointerup', { pointerId: 99 });
    await move(30, 0);
    await page.mouse.up();
    await expect(output).toHaveText(/150\D+1$/);
    await expect(handle).toHaveAttribute('aria-valuenow', '150');

    const back = await startDrag(page, handle);
    await back(20, 0);
    await back(0, 0);
    await page.mouse.up();
    await expect(output).toHaveText(/150\D+1$/);
  });

  for (const reason of ['pointercancel', 'lostpointercapture']) {
    test(`reverts the preview on ${reason}`, async ({ mount, page }) => {
      const root = await mount(story);
      const handle = root.getByRole('separator', { name: 'Details' });
      const move = await startDrag(page, handle);
      await move(-25, 0);
      await expect(handle).toHaveAttribute('aria-valuenow', '145');

      await handle.evaluate((element, cause) => {
        element.addEventListener('pointermove', (event) => {
          if (event instanceof PointerEvent) {
            if (cause === 'pointercancel') {
              element.dispatchEvent(new PointerEvent('pointercancel', { pointerId: event.pointerId }));
            } else {
              element.releasePointerCapture(event.pointerId);
            }
          }
        }, { once: true });
      }, reason);

      await move(-30, 0);
      await move(-40, 0);
      await page.mouse.up();

      await expect(handle).toHaveAttribute('aria-valuenow', '120');
      await expect.poll(() => root.locator('#details').evaluate((el) => el.getBoundingClientRect().width)).toBe(120);
      await expect(root.getByRole('status', { name: 'Details' })).toHaveText(/120\D+0$/);
    });
  }

  test('moves by keyboard step on the relevant axis and respects the limits', async ({ mount }) => {
    const root = await mount(story);
    const handle = root.getByRole('separator', { name: 'Navigation' });

    await root.getByRole('checkbox').first().press('Tab');
    await expect(handle).toBeFocused();
    await handle.press('ArrowRight');
    await expect(handle).toHaveAttribute('aria-valuenow', '130');
    await handle.press('Home');
    await handle.press('ArrowLeft');
    await expect(handle).toHaveAttribute('aria-valuenow', '72');
    await handle.press('End');
    await handle.press('ArrowRight');
    await expect(handle).toHaveAttribute('aria-valuenow', '180');
    await expect(root.getByRole('status', { name: 'Navigation' })).toHaveText(/180\D+3$/);

    const ignored = await handle.evaluate((el) =>
      ['ArrowDown', 'Enter', 'Escape'].map((key) => el.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }))));

    expect(ignored).toStrictEqual([true, true, true]);
  });

  test('reverses vertical motion in RTL for both sides', async ({ mount, page }) => {
    const root = await mount(story);

    await root.evaluate((el) => {
      el.setAttribute('dir', 'rtl');
    });

    const start = root.getByRole('separator', { name: 'Navigation' });
    const end = root.getByRole('separator', { name: 'Details' });
    await start.press('ArrowLeft');
    await end.press('ArrowLeft');
    await expect(start).toHaveAttribute('aria-valuenow', '130');
    await expect(end).toHaveAttribute('aria-valuenow', '110');

    const move = await startDrag(page, end);
    await move(30, 0);
    await page.mouse.up();
    await expect(end).toHaveAttribute('aria-valuenow', '140');
  });

  test('resizes top and bottom panels independently of text direction', async ({ mount, page }) => {
    const root = await mount(story);

    await root.evaluate((el) => {
      el.setAttribute('dir', 'rtl');
    });

    const top = root.getByRole('separator', { name: 'Preview' });
    const bottom = root.getByRole('separator', { name: 'Console' });

    await expect(top).toHaveAttribute('aria-orientation', 'horizontal');
    await top.press('ArrowUp');
    await expect(top).toHaveAttribute('aria-valuenow', '70');
    await root.getByRole('checkbox').last().uncheck();
    await bottom.press('ArrowDown');
    await expect(bottom).toHaveAttribute('aria-valuenow', '70');
    const move = await startDrag(page, bottom);
    await move(15, -20);
    await page.mouse.up();
    await expect(bottom).toHaveAttribute('aria-valuenow', '90');
  });

  test('disabling during drag cancels it and prevents further interaction', async ({ mount, page }) => {
    const root = await mount(story);
    const handle = root.getByRole('separator', { name: 'Navigation' });
    const toggle = root.getByRole('checkbox').first();
    const move = await startDrag(page, handle);
    await move(30, 0);
    await expect(handle).toHaveAttribute('aria-valuenow', '150');

    await toggle.press('Space');
    await page.mouse.up();
    await expect(handle).toHaveAttribute('aria-disabled', 'true');
    await expect(handle).toHaveAttribute('aria-valuenow', '120');
    await toggle.press('Tab');
    await expect(handle).not.toBeFocused();

    const disabledMove = await startDrag(page, handle);
    await disabledMove(20, 0);
    await page.mouse.up();
    await handle.dispatchEvent('keydown', { key: 'End' });
    await expect(root.getByRole('status', { name: 'Navigation' })).toHaveText(/120\D+0$/);
  });
});
