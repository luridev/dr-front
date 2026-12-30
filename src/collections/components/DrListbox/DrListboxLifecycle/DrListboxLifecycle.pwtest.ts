import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator } from '@playwright/test';

const story = 'collections/components/DrListbox/DrListboxLifecycle/DrListboxLifecycle';

async function expectVisibleOption(list: Locator, text: string) {
  const option = list.getByRole('option', { name: text, exact: true });
  await expect(list).toHaveAttribute('aria-activedescendant', await option.getAttribute('id') ?? '');
  await expect(option).toBeInViewport({ ratio: 1 });
}

test.describe('DrListbox lifecycle', () => {
  test('controlled value, mode and limit changes do not commit a proposal', async ({ mount, page }) => {
    const items = [0, 1, 2];
    const root = await mount(story, { items, value: 0 });
    const list = root.getByRole('listbox');
    const choices = list.getByRole('option', { selected: true });
    const requests = root.getByRole('status');
    await root.getByRole('button', { name: 'Focus' }).click();
    await expect(list).toBeFocused();
    await expect(choices).toHaveText('0');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(requests).toHaveText('[1]');
    await expect(choices).toHaveText('0');
    await root.update({ items, value: 2 });
    await expect(choices).toHaveText('2');
    await expectVisibleOption(list, '1');

    const full = { items, selected: [99, 0, 1], disabled: [0], limit: 3 };
    await root.update(full);
    await expect(choices).toHaveText(['0', '1']);
    await expect(list.getByRole('option', { name: '2' })).toBeDisabled();
    await root.update({ ...full, limit: 0 });
    await expect(choices).toHaveCount(2);
    await page.keyboard.press('ArrowDown');
    await expectVisibleOption(list, '1');
    await page.keyboard.press('Space');
    await expect(requests).toHaveText('[1,[99,0]]');
    await expect(choices).toHaveCount(2);
    await root.update({ ...full, selected: [], limit: 0 });
    await expect(list).not.toHaveAttribute('aria-activedescendant');
    await page.keyboard.press('Enter');
    await expect(requests).toHaveText('[1,[99,0]]');
    await root.update({ items, selected: [], limit: 1 });
    await list.getByRole('option').first().click();
    await expect(requests).toHaveText('[1,[99,0],[0]]');
    await expect(choices).toHaveCount(0);
  });

  test('mixed groups, slot data, names and classes follow updates while the active key survives', async ({ mount }) => {
    const initial = { items: [3, 0, 2, 1, -1, 4], value: 2, grouped: true, custom: true, disabled: [1] };
    const root = await mount(story, { ...initial, extraClass: 'custom', named: true });
    const list = root.getByRole('listbox');
    const options = list.getByRole('option');
    await expect(list).toHaveAccessibleName('Available numbers');
    await expect(list).toHaveAccessibleDescription('Pick a number');
    await expect(list).toContainClass('custom');
    await expect(list).not.toHaveAttribute('data-ignored');
    await expect(list.getByRole('group')).toHaveCount(2);
    await expect(list.getByRole('group').last()).toHaveAccessibleName('0');
    await expect(options).toHaveText(['3', '1', '0', '-1', '2', '4']);
    await expect(list.locator('[data-disabled=true]')).toHaveAttribute('data-index', '3');
    await list.focus();
    await expect(list.locator('[data-current=true]')).toHaveAttribute('data-selected', 'true');
    await list.press('ArrowUp');
    await expect(list.locator('[data-current=true]')).toHaveAttribute('data-index', '4');
    const id = await list.getAttribute('aria-activedescendant');
    await root.update({ ...initial, prefix: 'item ', items: [-1, 2, 3] });
    await expect(list).toBeFocused();
    await expect(list).toHaveAccessibleName('Numbers');
    await expect(list).not.toContainClass('custom');
    await expect(list).toHaveAttribute('aria-activedescendant', id ?? '');
    await expect(options).toHaveText(['item -1', 'item 2', 'item 3']);
    await expect(list.locator('[data-current=true]')).toHaveAttribute('data-index', '0');
    await root.update({ ...initial, prefix: 'new ' });
    await expect(list.locator('[data-current=true]')).toHaveText('new -1');
    await root.update({ items: [2, 3], value: 2 });
    await expectVisibleOption(list, '2');
    await expect(options).toHaveText(['2', '3']);
    await root.update({ items: [2, 3], value: 2, disabled: [2] });
    await expectVisibleOption(list, '3');
    await expect(root.getByRole('status')).toHaveText('[]');
  });

  test('active option scrolls into view on entry, movement and reorder', async ({ mount }) => {
    const items = Array.from({ length: 60 }, (_, index) => index);
    const root = await mount(story, { items, value: 39 });
    const list = root.getByRole('listbox');
    await list.focus();
    await expectVisibleOption(list, '39');
    await list.press('Home');
    await expectVisibleOption(list, '0');
    await list.press('End');
    await expectVisibleOption(list, '59');
    await root.update({ items: items.toReversed(), value: 39 });
    await expectVisibleOption(list, '59');
    await list.press('ArrowUp');
    await expectVisibleOption(list, '0');
  });

  test('empty and entirely disabled collections expose no phantom target', async ({ mount, page }) => {
    const root = await mount(story, { items: [] });
    const list = root.getByRole('listbox');
    await list.focus();
    await expect(list).toHaveAccessibleDescription(/Pick a number .+/);
    await expect(list.getByRole('option')).toHaveCount(0);
    await expect(list).not.toHaveAttribute('aria-activedescendant');
    await root.update({ items: [0, 1], value: 0, disabled: [0, 1] });
    await expect(list).toHaveAccessibleDescription('Pick a number');

    for (const key of ['Home', 'ArrowDown', 'Enter', 'End', 'ArrowUp', 'Space']) {
      await page.keyboard.press(key);
    }

    await expect(list).not.toHaveAttribute('aria-activedescendant');
    await expect(root.getByRole('status')).toHaveText('[]');
    await root.update({ items: [0, 1], value: 1 });
    await expectVisibleOption(list, '1');
    await page.keyboard.press('Tab');
    await expect(root.getByRole('button')).toBeFocused();
  });

  test('select-only trigger retains virtual focus through limits, replacement and reopening', async ({ mount, page }) => {
    const props = { popup: 'trigger', items: [0, 1, 2], selected: [1], limit: 2 };
    const root = await mount(story, props);
    const trigger = root.getByRole('combobox');
    const list = page.getByRole('listbox');
    await trigger.press('ArrowUp');
    await expect(list).toBeVisible();
    await expect(trigger).toBeFocused();
    const options = list.getByRole('option');
    await expect(trigger).toHaveAttribute('aria-activedescendant', await options.first().getAttribute('id') ?? '');
    await page.keyboard.press('Space');
    await expect(root.getByRole('status')).toHaveText('[[1,0]]');
    await root.update({ ...props, selected: [0, 1] });
    await expect(list.getByRole('option').last()).toBeDisabled();
    await page.keyboard.press('End');
    await expect(trigger).toHaveAttribute('aria-activedescendant', await options.nth(1).getAttribute('id') ?? '');
    await root.update({ ...props, items: [], selected: [0, 1] });
    await expect(trigger).not.toHaveAttribute('aria-activedescendant');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(trigger).not.toHaveAttribute('aria-controls');
    await root.update({ popup: 'trigger', items: [2, 3], value: 3 });
    await trigger.press('Home');
    await expect(list).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(root.getByRole('status')).toHaveText('[[1,0],2]');
    await expect(list).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
});
