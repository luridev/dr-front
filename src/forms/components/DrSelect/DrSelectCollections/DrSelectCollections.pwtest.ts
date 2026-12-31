import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator } from '@playwright/test';
import type { SelectCollectionOperation } from '@/forms/components/DrSelect/DrSelectCollections/types.support';

const story = 'forms/components/DrSelect/DrSelectCollections/DrSelectCollections';

async function expectActiveVisible(list: Locator, focus: Locator, name: string) {
  const option = list.getByRole('option', { name, exact: true });
  await expect(focus).toHaveAttribute('aria-activedescendant', await option.getAttribute('id') ?? '');

  await expect.poll(() => option.evaluate((element) => {
    const listbox = element.closest<HTMLElement>('[role="listbox"]');

    if (listbox == null) {
      return false;
    }

    const viewport = listbox.getBoundingClientRect();
    const bounds = element.getBoundingClientRect();
    const top = viewport.top + listbox.clientTop;

    return bounds.height > 0 && bounds.top >= top - 1 && bounds.bottom <= top + listbox.clientHeight + 1;
  })).toBe(true);
}

test.describe('DrSelectCollections', () => {
  for (const [mode, width] of [['desktop', 900], ['mobile', 390]] as const) {
    test(`${mode} stateful item slots follow object identity across collection changes`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 640 });
      const root = await mount(story, { stateful: true });
      const trigger = root.getByRole('combobox', { includeHidden: true });
      const list = page.getByRole('listbox');
      const options = list.getByRole('option');

      const instances = () => options.locator('[data-instance]').evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('data-instance')));

      await trigger.press('Enter');
      await expect(options).toHaveText(['1/1', '2/2', '3/3', '4/4']);
      const initial = await instances();
      expect(new Set(initial).size).toBe(4);
      const [first, second, third, fourth] = initial;
      await root.update({ stateful: true, operation: 'reverse' });
      await expect(options).toHaveText(['4/4', '3/3', '2/2', '1/1']);
      expect(await instances()).toStrictEqual([fourth, third, second, first]);
      await expectActiveVisible(list, mode === 'mobile' ? list : trigger, '3/3');
      await expect(list.getByRole('option', { selected: true })).toHaveText('2/2');

      await root.update({ stateful: true, operation: 'add' });
      await expect(options).toHaveText(['43/43', '4/4', '3/3', '2/2', '1/1']);
      const [added, ...remaining] = await instances();
      expect(remaining).toStrictEqual([fourth, third, second, first]);
      expect(initial).not.toContain(added);

      await root.update({ stateful: true, operation: 'remove' });
      await expect(options).toHaveText(['43/43', '4/4', '3/3', '1/1']);
      expect(await instances()).toStrictEqual([added, fourth, third, first]);
      await expect(list.getByRole('option', { selected: true })).toHaveCount(0);

      await root.update({ stateful: true, operation: 'clone-first' });
      const [replacement, ...preserved] = await instances();
      expect(replacement).not.toBe(added);
      expect(preserved).toStrictEqual([fourth, third, first]);
      await expect(root.getByRole('status', { name: 'Updates' })).toHaveText('0');
    });

    test(`${mode} navigation updates only the affected item slots and keeps live data`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 640 });
      const root = await mount(story);
      const trigger = root.getByRole('combobox', { includeHidden: true });
      const list = page.getByRole('listbox');
      const focus = mode === 'mobile' ? list : trigger;

      const rendered = () => list.locator('[data-render]').evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('data-render')));

      await trigger.press('Enter');
      await expectActiveVisible(list, focus, 'Option 20');
      await expect(trigger.locator('[data-active]')).toHaveAttribute('data-active', String(mode === 'desktop'));
      const before = await rendered();
      await page.keyboard.press('ArrowDown');
      await expectActiveVisible(list, focus, 'Option 21');
      const after = await rendered();
      expect(after.filter((value, index) => value !== before[index])).toHaveLength(2);
      await expect(trigger.locator('[data-active]')).toHaveAttribute('data-active', 'false');
      await root.update({ operation: 'rename' });
      await expect(list.getByRole('option', { name: /^Updated / })).toHaveCount(before.length);
      await expect(trigger).toHaveText('Updated 20');
      await expectActiveVisible(list, focus, 'Updated 21');
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    });

    test(`${mode} manual scroll survives a copy and external selection restores visibility`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 480 });
      const root = await mount(story);
      const trigger = root.getByRole('combobox', { includeHidden: true });
      const list = page.getByRole('listbox');
      const focus = mode === 'mobile' ? list : trigger;
      await trigger.press('Enter');
      await expectActiveVisible(list, focus, 'Option 20');

      await list.evaluate((element) => {
        element.scrollTop = 0;
      });

      await root.update({ operation: 'copy' });
      expect(await list.evaluate((element) => element.scrollTop)).toBe(0);
      await page.keyboard.press('ArrowDown');
      await expectActiveVisible(list, focus, 'Option 21');
      await page.keyboard.press('End');
      await root.update({ operation: 'shrink' });
      await expectActiveVisible(list, focus, 'Option 20');
      await page.keyboard.press('Home');
      await root.update({ operation: 'last' });
      await expectActiveVisible(list, focus, 'Option 25');
      await root.update({ operation: 'remove' });
      await expectActiveVisible(list, focus, 'Option 1');
      await expect(list.getByRole('option', { selected: true })).toHaveCount(0);
      await expect(trigger).toHaveText('Option 25');
      await root.update({ operation: 'return' });
      await expectActiveVisible(list, focus, 'Option 1');
      await expect(list.getByRole('option', { selected: true })).toHaveText('Option 25');
      await page.keyboard.press('Escape');
      await expect(root.getByRole('status', { name: 'Updates' })).toHaveText('0');
    });

    test(`${mode} empty collections disable and close the Select, release modality and reopen after refill`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 400 });
      const root = await mount(story);
      const trigger = root.getByRole('combobox', { name: 'Collection', includeHidden: true });
      const list = page.getByRole('listbox', { name: 'Collection' });
      const dialog = page.getByRole('dialog', { name: 'Collection' });
      const focus = mode === 'mobile' ? list : trigger;

      await trigger.press('Enter');
      await expect(list).toBeVisible();
      await expectActiveVisible(list, focus, 'Option 20');

      await expect(dialog).toBeVisible({ visible: mode === 'mobile' });
      await expect(page.locator('[inert]').first()).toBeAttached({ attached: mode === 'mobile' });

      await expect.poll(() => page.locator('body').evaluate((element) => getComputedStyle(element).overflow === 'hidden'))
        .toBe(mode === 'mobile');

      await root.update({ operation: 'clear' });
      await expect(trigger).toBeDisabled();
      await expect(list).toHaveCount(0);
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).not.toHaveAttribute('aria-controls');
      await expect(trigger).not.toHaveAttribute('aria-activedescendant');
      await expect(page.locator('[inert]')).toHaveCount(0);
      await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
      await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
      await expect(root.getByTestId('selection')).toHaveText('Option 20');

      await root.update({ operation: 'restore' });
      await expect(trigger).toBeEnabled();
      await trigger.press('Enter');
      await expect(list).toBeVisible();
      const controlled = mode === 'mobile' ? dialog : list;
      await expect(trigger).toHaveAttribute('aria-controls', await controlled.getAttribute('id') ?? '');
      await expectActiveVisible(list, focus, 'Option 20');
      await expect(list.getByRole('option', { selected: true })).toHaveText('Option 20');
      await list.getByRole('option', { name: 'Option 21', exact: true }).click();
      await expect(list).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(root.getByTestId('selection')).toHaveText('Option 21');
      await expect(page.locator('[inert]')).toHaveCount(0);
    });

    test(`${mode} collection mutations keep the active option visible and preserve selection by identity`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 320 });
      const root = await mount(story);
      const trigger = root.getByRole('combobox', { name: 'Collection' });
      const list = page.getByRole('listbox', { name: 'Collection' });
      const focus = mode === 'mobile' ? list : trigger;

      await trigger.press('Enter');
      await expect(focus).toBeFocused();
      await page.keyboard.press('End');
      await expectActiveVisible(list, focus, 'Option 40');

      const operations: Array<[SelectCollectionOperation, string]> = [
        ['reverse', 'Option 1'],
        ['splice', 'Option 1'],
        ['replace', 'Option 21'],
        ['add', 'Option 22'],
      ];

      for (const [operation, activeName] of operations) {
        await list.evaluate((element) => {
          element.scrollTop = 0;
        });

        await root.update({ operation });
        await expectActiveVisible(list, focus, activeName);
      }

      await expect(list.getByRole('option', { selected: true })).toHaveText('Option 20');
      await expect(root.getByTestId('selection')).toHaveText('Option 20');
      await page.keyboard.press('ArrowUp');
      await expectActiveVisible(list, focus, 'Option 23');
      await page.keyboard.press('Enter');
      await expect(list).toHaveCount(0);
      await expect(root.getByTestId('selection')).toHaveText('Option 23');
      await expect(trigger).toBeFocused();
    });
  }
});
