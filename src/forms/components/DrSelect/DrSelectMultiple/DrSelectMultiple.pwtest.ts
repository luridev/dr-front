import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator } from '@playwright/test';

const story = 'forms/components/DrSelect/DrSelectMultiple/DrSelectMultiple';

async function expectActive(list: Locator, name: string) {
  const active = list.getByRole('option', { name, exact: true });
  await expect(list).toHaveAttribute('aria-activedescendant', await active.getAttribute('id') ?? '');
  await expect(active).toBeInViewport({ ratio: 1 });
}

function renders(owner: Locator) {
  return owner.evaluate((element) =>
    Array.from(element.querySelectorAll('[data-render]'), (node) => node.getAttribute('data-render')));
}

function scrollTop(list: Locator) {
  return list.evaluate((element) => element.scrollTop);
}

test.describe('DrSelect live multiple selection', () => {
  for (const width of [1080, 390]) {
    test(`successive toggles keep the active row and only update affected slots at ${width}px`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 610 });
      const root = await mount(story);
      const trigger = root.getByRole('button', { name: 'Members', exact: true });
      const list = page.getByRole('listbox');
      const accepted = root.getByRole('status', { includeHidden: true });

      await expect(trigger).toHaveAccessibleDescription('User 0 Choose reviewers');
      const field = root.getByRole('button', { name: 'Members', exact: true, includeHidden: true });
      const first = await renders(field);
      await trigger.press('Enter');
      await expect(list).toBeFocused();
      await page.keyboard.press('End');
      await expectActive(list, 'User 63');
      const initial = await renders(list);
      await page.keyboard.press('ArrowUp');
      await expectActive(list, 'User 62');
      const moved = await renders(list);
      expect(moved.filter((stamp, i) => stamp !== initial[i])).toHaveLength(2);
      const top = await scrollTop(list);

      await page.keyboard.press('Enter');
      await expect(accepted).toHaveText('0,62');
      await expectActive(list, 'User 62');
      expect(await scrollTop(list)).toBe(top);
      const toggled = await renders(list);
      expect(toggled.filter((stamp, i) => stamp !== moved[i])).toHaveLength(1);
      expect((await renders(field))[0]).toBe(first[0]);
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('Space');
      await expect(accepted).toHaveText('0,62,61');
      await page.keyboard.press('Space');
      await expect(accepted).toHaveText('0,62');
      await expectActive(list, 'User 61');

      await root.update({ operation: 'select' });
      await expect(list.getByRole('option', { selected: true })).toHaveText(['User 2', 'User 3']);
      await expectActive(list, 'User 61');
      expect(await scrollTop(list)).toBe(top);
      await root.update({ operation: 'reverse' });
      await expectActive(list, 'User 61');
      await root.update({ operation: 'replace' });
      await expectActive(list, 'New 61');
      await expect(list.getByRole('option', { selected: true })).toHaveText(['New 3', 'New 2']);
      await expect(accepted).toHaveAttribute('data-updates', '3');

      if (width === 390) {
        await page.getByRole('button', { name: 'Готово' }).click();
      } else {
        await page.keyboard.press('Escape');
      }

      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveText('New 2, New 3');
    });

    test(`Escape unwinds the list, dropdown and dialog in order at ${width}px`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 760 });
      const root = await mount(story, { nested: true });
      await root.getByRole('button', { name: 'Edit' }).click();
      const opener = page.getByRole('button', { name: 'Open people' });
      await opener.press('Enter');
      const draft = page.getByRole('textbox', { name: 'Draft' });
      await draft.fill('Still editing');
      const trigger = page.getByRole('button', { name: 'Members', exact: true });
      await trigger.press('Enter');
      const list = page.getByRole('listbox');
      await expect(list).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(list.getByRole('option', { selected: true })).toHaveCount(2);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveText('User 0, User 1');
      await page.keyboard.press('Tab');
      const clear = page.getByRole('button', { name: 'Clear Members' });
      await expect(clear).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(clear).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(draft).toHaveValue('Still editing');
      await page.keyboard.press('Escape');
      await expect(opener).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });
  }

  test('removed values still count, reloaded locks control clearing, external changes are silent', async ({ mount, page }) => {
    const root = await mount(story, { max: 1 });
    const trigger = root.getByRole('button', { name: 'Members', exact: true });
    const clear = root.getByRole('button', { name: /Очистить/ });
    const accepted = root.getByRole('status');
    await trigger.press('Enter');
    const list = page.getByRole('listbox');
    await root.update({ max: 1, operation: 'remove' });
    await expect(trigger).toHaveText('User 0');
    await expect(trigger.locator('[data-index]')).toHaveAttribute('data-index', '-1');
    await expect(list.getByRole('option', { disabled: false })).toHaveCount(0);
    await expect(list).not.toHaveAttribute('aria-activedescendant');
    await root.update({ max: 1, operation: 'restore' });
    await expectActive(list, 'User 0');
    await root.update({ max: 2, operation: 'lock' });
    await expect(list.getByRole('option', { selected: true })).toBeDisabled();
    await expect(clear).toHaveCount(0);
    await expectActive(list, 'New 1');
    await expect(accepted).toHaveAttribute('data-updates', '0');
    await page.keyboard.press('Space');
    await expect(accepted).toHaveText('0,1');
    await root.update({ max: 0 });
    await expect(list.getByRole('option', { disabled: false })).toHaveText(['New 1']);
    await page.keyboard.press('Escape');
    await clear.click();
    await expect(accepted).toHaveText('0');
    await expect(clear).toHaveCount(0);
    await root.update({ operation: 'unlock' });
    await clear.click();
    await expect(accepted).toHaveText('');
    await expect(accepted).toHaveAttribute('data-updates', '3');
  });

  test('rejected toggles and clearing leave the accepted model intact', async ({ mount, page }) => {
    const root = await mount(story, { reject: true });
    const trigger = root.getByRole('button', { name: 'Members', exact: true });
    await trigger.press('ArrowDown');
    const list = page.getByRole('listbox');
    await expectActive(list, 'User 1');
    await page.keyboard.press('Space');
    await expectActive(list, 'User 1');
    await expect(list.getByRole('option', { selected: true })).toHaveText(['User 0']);
    await page.keyboard.press('Tab');
    const clear = root.getByRole('button', { name: /Очистить/ });
    await expect(clear).toBeFocused();
    await expect(list).toHaveCount(0);
    await clear.press('Enter');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveText('User 0');
    await expect(root.getByRole('status')).toHaveAttribute('data-updates', '2');
    await trigger.press('Enter');
    await expect(list).toBeFocused();
    await clear.click();
    await expect(root.getByRole('status')).toHaveAttribute('data-updates', '3');
    await expect(list.getByRole('option', { selected: true })).toHaveText(['User 0']);
    await expect(list).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(root.getByRole('button', { name: 'Before' })).toBeFocused();
  });

  test('a large selection stays within the field and the panel follows the entire control', async ({ mount, page }) => {
    const root = await mount(story);
    const trigger = root.getByRole('button', { name: 'Members', exact: true });
    const clear = root.getByRole('button', { name: /Очистить/ });
    const height = await trigger.evaluate((button) => button.clientHeight);

    await root.update({ operation: 'long' });
    await expect(trigger).toHaveAccessibleDescription(`${'Long name '.repeat(24)}Choose reviewers`);
    expect(await trigger.evaluate((button) => button.clientHeight)).toBe(height);
    await expect(clear).toBeInViewport({ ratio: 1 });
    await root.update({ operation: 'all' });
    await expect(trigger).toContainText('User 63');
    expect(await trigger.evaluate((button) => button.clientHeight)).toBe(height);
    await expect(clear).toBeInViewport({ ratio: 1 });
    expect(await trigger.evaluate((button) => button.scrollWidth <= button.clientWidth)).toBe(true);
    const left = await trigger.boundingBox();
    const right = await clear.boundingBox();
    await trigger.press('Enter');
    const list = page.getByRole('listbox');
    await expect(list).toBeFocused();
    const panel = await list.boundingBox();
    expect((panel?.x ?? 0) + (panel?.width ?? 0)).toBeGreaterThanOrEqual((right?.x ?? 0) + (right?.width ?? 0));
    expect(panel?.x).toBeCloseTo(left?.x ?? 0, -1);
    await page.keyboard.press('Escape');
    await root.update({ disabled: true });
    await expect(trigger).toBeDisabled();
    await expect(clear).toHaveCount(0);
  });
});
