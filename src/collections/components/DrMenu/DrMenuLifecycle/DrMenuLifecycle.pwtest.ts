import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator, Page } from '@playwright/test';

const story = 'collections/components/DrMenu/DrMenuLifecycle/DrMenuLifecycle';

const items = [
  { id: 'a', title: 'Archive', disabled: true },
  { id: 'gap', divider: true },
  { id: 'b', title: 'Bookmark' },
  { id: 'c', title: 'Browse', divider: true },
  { id: 'd', title: 'Delete', disabled: true },
] as const;

const popup = { items, popup: true };
const many = Array.from({ length: 64 }, (_, index) => ({ id: String(index), title: `Tool ${index}` }));

async function pressAtCenter(page: Page, target: Locator, touch: boolean) {
  // Playwright's locator actions refuse aria-disabled targets. Exercise the actual pointer path.
  const point = await target.evaluate((button) => {
    const rect = button.getBoundingClientRect();

    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });

  if (touch) {
    await page.touchscreen.tap(point.x, point.y);
  } else {
    await page.mouse.click(point.x, point.y);
  }
}

async function expectVisibleCommand(menu: Locator, target: Locator) {
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();

  const bounds = await menu.boundingBox();
  const button = await target.boundingBox();

  if (bounds == null || button == null) {
    throw new Error('Expected both the menu and the focused command to have bounds.');
  }

  expect(button.y).toBeGreaterThanOrEqual(bounds.y - 1);
  expect(button.y + button.height).toBeLessThanOrEqual(bounds.y + bounds.height + 1);
}

test.describe('DrMenu', () => {
  test('every opening key lands on a physical command, including disabled boundaries', async ({ mount, page }) => {
    const root = await mount(story, popup);
    const trigger = root.getByRole('button', { name: 'Tools' });
    const menu = page.getByRole('menu', { name: 'Tools' });
    const commands = menu.getByRole('menuitem');
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');

    for (const key of ['Enter', 'Space', 'ArrowDown', 'ArrowUp']) {
      await trigger.press(key);
      await expect(commands).toHaveCount(4);
      await expect(menu.getByRole('separator')).toHaveCount(2);
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(trigger).toHaveAttribute('aria-controls', await menu.getAttribute('id') ?? '');
      await expect(trigger).not.toHaveAttribute('aria-activedescendant');
      await expect(key === 'ArrowUp' ? commands.last() : commands.first()).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(trigger).not.toHaveAttribute('aria-controls');
    }
  });

  test('roves across real commands, wraps, finds prefixes and ignores modified and IME keys', async ({ mount, page }) => {
    const root = await mount(story, popup);
    await root.getByRole('button', { name: 'Tools' }).press('ArrowUp');
    const commands = page.getByRole('menuitem');
    await expect(commands.last()).toBeFocused();

    for (const [key, index] of [
      ['ArrowDown', 0], ['ArrowUp', 3], ['Home', 0], ['ArrowDown', 1], ['End', 3],
      ['b', 1], ['b', 2], ['Home', 0], ['b', 1], ['r', 2], ['Control+ArrowUp', 2],
    ] as const) {
      await page.keyboard.press(key);
      await expect(commands.nth(index)).toBeFocused();
    }

    for (const flags of [{ isComposing: true }, { keyCode: 229 }]) {
      await commands.nth(2).dispatchEvent('keydown', { key: 'Home', ...flags });
      await expect(commands.nth(2)).toBeFocused();
    }

    await page.keyboard.press('ArrowUp');
    await expect(commands.nth(1)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(root.getByRole('button', { name: 'After' })).toBeFocused();
    await expect(commands).toHaveCount(0);
    await root.getByRole('button', { name: 'Tools' }).press('Space');
    await expect(commands.first()).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(root.getByRole('button', { name: 'Before' })).toBeFocused();
    await expect(commands).toHaveCount(0);
  });

  test('a held arrow keeps moving but a held modified activation invokes only once', async ({ mount, page }) => {
    const root = await mount(story, { items });
    const commands = root.getByRole('menuitem');
    await root.getByRole('button', { name: 'Before' }).press('Tab');
    await expect(commands.first()).toBeFocused();
    await page.keyboard.down('ArrowDown');
    await page.keyboard.down('ArrowDown');
    await page.keyboard.up('ArrowDown');
    await expect(commands.nth(2)).toBeFocused();
    await page.keyboard.down('Shift');

    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(root.getByTestId('events')).toHaveText('c:3');
    await page.keyboard.down('Space');
    await page.keyboard.down('Space');
    await page.keyboard.up('Space');
    await page.keyboard.up('Shift');
    await expect(root.getByTestId('events')).toHaveText('c:3,c:3');
    await expect(commands.nth(2)).toBeFocused();
  });

  test('an entirely disabled menu stays open and exposes each command without invoking it', async ({ mount, page }) => {
    const root = await mount(story, { ...popup, allDisabled: true });
    const trigger = root.getByRole('button', { name: 'Tools' });
    await trigger.click();
    const commands = page.getByRole('menuitem');
    await expect(commands.first()).toBeFocused();

    for (let index = 0; index < 4; index += 1) {
      const current = commands.nth(index);
      await expect(current).toHaveAttribute('aria-disabled', 'true');
      await expect(current).toBeFocused();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');
      await expect(current).toBeFocused();
      await page.keyboard.press('ArrowDown');
    }

    await expect(commands.first()).toBeFocused();
    await expect(root.getByTestId('events')).toHaveText('open');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });

  for (const [pointer, touch] of [['mouse', false], ['touch', true]] as const) {
    test.describe(`${pointer} input`, () => {
      test.use({ hasTouch: touch });

      test('disabled commands take focus and enabled commands close before invoking once', async ({ mount, page }) => {
        await page.setViewportSize({ width: touch ? 390 : 1024, height: 700 });
        const root = await mount(story, popup);
        const trigger = root.getByRole('button', { name: 'Tools' });

        if (touch) {
          await trigger.tap();
        } else {
          await trigger.click();
        }

        const commands = page.getByRole('menuitem');
        await expect(commands.first()).toBeFocused();
        await expect(page.getByRole('dialog')).toHaveCount(0);
        await pressAtCenter(page, commands.last(), touch);
        await expect(commands.last()).toBeFocused();
        await expect(root.getByTestId('events')).toHaveText('open');
        await pressAtCenter(page, commands.nth(2), touch);
        await expect(commands).toHaveCount(0);
        await expect(root.getByTestId('events')).toHaveText('open,close,c:3');
        await expect(trigger).toBeFocused();
      });
    });
  }

  test('preserves the focused command on replacement and reorder, then moves forward or back on removal', async ({ mount, page }) => {
    const root = await mount(story, popup);
    const trigger = root.getByRole('button', { name: 'Tools' });
    await trigger.press('Enter');
    const archive = page.getByRole('menuitem', { name: 'Archive' });
    await expect(archive).toBeFocused();
    await page.keyboard.press('ArrowDown');
    const selected = page.getByRole('menuitem', { name: 'Bookmark' });
    await expect(selected).toBeFocused();
    const moved = [items[3], items[1], items[0], { ...items[2], disabled: true }, items[4]];
    await root.update({ popup: true, items: moved });
    await expect(selected).toBeFocused();
    await expect(selected).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Enter');
    await expect(root.getByTestId('events')).toHaveText('open');
    await root.update({ popup: true, items: moved.filter((item) => item.id !== 'b') });
    await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
    await root.update({ popup: true, items: moved.slice(0, 3) });
    await expect(archive).toBeFocused();
    await root.update({ popup: true, items: [items[1]] });
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(root.getByTestId('events')).toHaveText('open,close');
  });

  test('closes on an empty popup and restores a standalone menu without stealing focus', async ({ mount, page }) => {
    const root = await mount(story, { popup: true, items: [] });
    const trigger = root.getByRole('button', { name: 'Tools' });
    await trigger.press('Enter');
    await expect(root.getByTestId('events')).toHaveText('open,close');
    await expect(trigger).toBeFocused();
    await root.update({ items });
    const after = root.getByRole('button', { name: 'After' });
    await after.focus();
    await root.update({ items: [items[1]] });
    await expect(root.getByRole('status', { name: 'More tools' })).toBeVisible();
    await root.update({ items });
    await expect(after).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(root.getByRole('menuitem').first()).toBeFocused();
    await root.update({ items: [] });
    await expect(root.getByRole('status', { name: 'More tools' })).toBeFocused();
    await root.update({ items });
    await expect(root.getByRole('menuitem').first()).toBeFocused();
  });

  test('an isolated slot update repairs the Tab stop even without an items update', async ({ mount, page }) => {
    const root = await mount(story, { items: [items[2]], action: 'hide' });
    const command = root.getByRole('menuitem');
    await command.press('Enter');
    await expect(command).toHaveCount(0);
    await expect(root.getByRole('status', { name: 'More tools' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(root.getByRole('button', { name: 'After' })).toBeFocused();
  });

  test('standalone menu has a single Tab stop and invokes once per key with the source index', async ({ mount, page }) => {
    const root = await mount(story, { items });
    const menu = root.getByRole('menu', { name: 'More tools' });
    await expect(menu).toHaveAccessibleDescription('Choose a command');
    await expect(menu).toHaveClass(/TestMenu/u);
    await expect(menu.getByRole('separator').first()).toHaveClass(/TestDivider/u);
    const bookmark = menu.getByRole('menuitem', { name: 'Bookmark' });
    await expect(bookmark).toHaveClass(/TestCommand/u);
    await root.getByRole('button', { name: 'Before' }).press('Tab');
    await expect(menu.getByRole('menuitem').first()).toBeFocused();
    await page.keyboard.press('b');
    await expect(bookmark).toBeFocused();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(root.getByTestId('events')).toHaveText('b:2');
    await page.keyboard.press('Space');
    await expect(root.getByTestId('events')).toHaveText('b:2,b:2');
    await page.keyboard.press('Tab');
    await expect(root.getByRole('button', { name: 'After' })).toBeFocused();
    await root.update({ items: items.toReversed() });
    await expect(root.getByRole('button', { name: 'After' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(bookmark).toBeFocused();
    await root.update({ items, action: 'hide' });
    await expect(bookmark).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(bookmark).toHaveCount(0);
    await expect(menu.getByRole('menuitem', { name: 'Browse' })).toBeFocused();
  });

  test('a command can open a dialog, move focus or remove the trigger', async ({ mount, page }) => {
    const root = await mount(story, { ...popup, action: 'dialog' });
    const trigger = root.getByRole('button', { name: 'Tools' });
    const commands = page.getByRole('menuitem');
    const after = root.getByRole('button', { name: 'After' });

    async function invokeBookmark() {
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
    }

    await trigger.press('Enter');
    await expect(commands.first()).toBeFocused();
    await invokeBookmark();
    const dialog = page.getByRole('dialog', { name: 'Command dialog' });
    await expect(dialog.getByRole('heading')).toBeFocused();
    await expect(commands).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();

    await root.update({ ...popup, action: 'focus' });
    await trigger.press('Enter');
    await expect(commands.first()).toBeFocused();
    await invokeBookmark();
    await expect(commands).toHaveCount(0);
    await expect(after).toBeFocused();

    await root.update({ ...popup, action: 'remove' });
    await trigger.press('Enter');
    await expect(commands.first()).toBeFocused();
    await invokeBookmark();
    await expect(commands).toHaveCount(0);
    await expect(after).toBeFocused();
    await expect(trigger).toHaveCount(0);
    await expect(root.getByTestId('events')).toHaveText('open,close,b:2,open,close,b:2,open,close,b:2');
  });

  test('inserting separators keeps the same focused disabled command visible', async ({ mount, page }) => {
    const root = await mount(story, { items: many, allDisabled: true });
    const menu = root.getByRole('menu');
    const last = menu.getByRole('menuitem').last();
    await root.getByRole('button', { name: 'Before' }).press('Tab');
    await page.keyboard.press('End');
    await expectVisibleCommand(menu, last);
    const divided = many.map((item, index) => ({ ...item, divider: index > 0 }));
    await root.update({ items: divided, allDisabled: true });
    await expectVisibleCommand(menu, last);
    await page.keyboard.press('Enter');
    await expect(root.getByTestId('events')).toBeEmpty();
  });

  test('wrapping a preceding label keeps the focused command visible', async ({ mount, page }) => {
    await page.setViewportSize({ width: 540, height: 720 });
    const root = await mount(story, { items: many, popup: true });
    const menu = page.getByRole('menu');
    const last = menu.getByRole('menuitem').last();
    await root.getByRole('button', { name: 'Tools' }).press('Enter');
    await expect(menu.getByRole('menuitem').first()).toBeFocused();
    await page.keyboard.press('End');
    await expectVisibleCommand(menu, last);
    const title = 'A longer command description that wraps onto several lines. '.repeat(12);
    const wrapped = many.map((item, index) => index === many.length - 2 ? { ...item, title } : item);
    await root.update({ items: wrapped, popup: true });
    await expectVisibleCommand(menu, last);
  });

  test('shrinking the floating panel keeps the focused command visible', async ({ mount, page }) => {
    await page.setViewportSize({ width: 540, height: 720 });
    const root = await mount(story, { items: many, popup: true });
    const menu = page.getByRole('menu');
    const last = menu.getByRole('menuitem').last();
    await root.getByRole('button', { name: 'Tools' }).press('ArrowUp');
    await expectVisibleCommand(menu, last);

    // Scrolling through the remaining padding still leaves the last command fully visible.
    await menu.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });

    const height = await menu.evaluate((element) => element.clientHeight);
    await page.setViewportSize({ width: 540, height: 230 });
    await expect.poll(() => menu.evaluate((element) => element.clientHeight)).toBeLessThan(height);
    await expectVisibleCommand(menu, last);
  });

  test('a wider label does not undo a manual scroll when the popup resizes', async ({ mount, page }) => {
    const root = await mount(story, { items: many, popup: true });
    const menu = page.getByRole('menu');
    const last = menu.getByRole('menuitem').last();
    await root.getByRole('button', { name: 'Tools' }).press('ArrowUp');
    await expectVisibleCommand(menu, last);

    const { top, width } = await menu.evaluate((element) => {
      element.scrollTop = element.scrollHeight / 2;

      return { top: element.scrollTop, width: element.clientWidth };
    });

    await expect(last).not.toBeInViewport();
    const wider = many.map((item, index) => index === 0 ? { ...item, title: 'Updated command label' } : item);
    await root.update({ items: wider, popup: true });
    await expect.poll(() => menu.evaluate((element) => element.clientWidth)).toBeGreaterThan(width);
    await expect(last).toBeFocused();
    expect(await menu.evaluate((element) => element.scrollTop)).toBe(top);
    await page.keyboard.press('End');
    await expectVisibleCommand(menu, last);
  });

  test('refresh preserves manual scrolling and respects focus outside the menu', async ({ mount, page }) => {
    const root = await mount(story, { items: many });
    const menu = root.getByRole('menu');
    const first = menu.getByRole('menuitem').first();
    await root.getByRole('button', { name: 'Before' }).press('Tab');
    await expect(first).toBeFocused();

    const top = await menu.evaluate((element) => {
      element.scrollTop = element.scrollHeight / 2;

      return element.scrollTop;
    });

    await expect(first).not.toBeInViewport();
    await root.update({ items: [...many], allDisabled: true });
    await expect(first).toBeFocused();
    expect(await menu.evaluate((element) => element.scrollTop)).toBe(top);
    await page.keyboard.press('Tab');
    const after = root.getByRole('button', { name: 'After' });
    await expect(after).toBeFocused();
    await root.update({ items: many.toReversed() });
    await expect(after).toBeFocused();
    expect(await menu.evaluate((element) => element.scrollTop)).toBe(top);
  });

  test('last and first commands stay visible in a short floating panel', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 350 });
    const root = await mount(story, { items: many, popup: true });
    const menu = page.getByRole('menu');
    const commands = menu.getByRole('menuitem');
    await root.getByRole('button', { name: 'Tools' }).press('ArrowUp');
    await expectVisibleCommand(menu, commands.last());
    await page.keyboard.press('Home');
    await expectVisibleCommand(menu, commands.first());

    await menu.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });

    await page.keyboard.press('Home');
    await expectVisibleCommand(menu, commands.first());
    await page.keyboard.press('End');
    await expectVisibleCommand(menu, commands.last());
    await root.update({ items: many.toReversed(), popup: true });
    await expectVisibleCommand(menu, commands.first());
  });
});
