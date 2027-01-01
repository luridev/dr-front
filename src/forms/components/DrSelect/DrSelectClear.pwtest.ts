import { expect, test } from '~/tests/playwright/fixtures';

const gallery = 'forms/components/DrSelect/DrSelectMultipleGallery';
const story = 'forms/components/DrSelect/DrSelectClear';
const selects = [['Single', 'combobox'], ['Multiple', 'button']] as const;

test.describe('DrSelect clear focus', () => {
  for (const [label, action, next, remaining] of [
    ['Topics', 'click', 'Content', 0],
    ['Participants', 'tap', 'Alex Chen', 1],
  ] as const) {
    test.describe(label, () => {
      test.use({ hasTouch: action === 'tap' });

      test('clearing an open list keeps keyboard navigation on the active row', async ({ mount, page }) => {
        const root = await mount(gallery);
        const trigger = root.getByRole('button', { name: label, exact: true });
        const clear = root.getByRole('button', { name: `Clear ${label}` });
        const list = page.getByRole('listbox', { name: label });
        const selected = list.getByRole('option', { selected: true });

        await trigger[action]();
        await expect(list).toBeFocused();
        const active = await list.getAttribute('aria-activedescendant');
        await clear[action]();
        await expect(clear).toHaveCount(0);
        await expect(selected).toHaveCount(remaining);
        await expect(list.getByRole('option', { selected: true, disabled: true })).toHaveCount(remaining);
        await expect(list).toBeFocused();
        await expect(list).toHaveAttribute('aria-activedescendant', active ?? '');
        await page.keyboard.press('ArrowDown');
        const target = list.getByRole('option', { name: next });
        await expect(list).toHaveAttribute('aria-activedescendant', await target.getAttribute('id') ?? '');
        await page.keyboard.press('Enter');
        await expect(target).toHaveAttribute('aria-selected', 'true');
        await expect(list).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
        await clear[action]();
        await expect(clear).toHaveCount(0);
        await expect(trigger).toBeFocused();
      });
    });
  }

  test('clearing an open Single keeps the combobox in control', async ({ mount, page }) => {
    const root = await mount(gallery);
    const trigger = root.getByRole('combobox', { name: 'Contact' });
    const list = page.getByRole('listbox', { name: 'Contact' });
    await trigger.press('Enter');
    await root.getByRole('button', { name: 'Clear Contact' }).click();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(list.getByRole('option', { selected: true })).toHaveCount(0);
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await expect(list).toHaveCount(0);
    await expect(trigger).toHaveText('Noah Kim');
    await expect(trigger).toBeFocused();
  });

  test.describe('rejected clear', () => {
    test.use({ hasTouch: true });

    for (const [label, role] of selects) {
      test(`a tap proposes one change and keeps the open ${label} selection and focus`, async ({ mount, page }) => {
        const root = await mount(story);
        const trigger = root.getByRole(role, { name: label, exact: true });
        const clear = root.getByRole('button', { name: `Clear ${label}` });
        const list = page.getByRole('listbox');
        const owner = role === 'combobox' ? trigger : list;

        await trigger.tap();
        await expect(list).toBeVisible();
        await expect(owner).toBeFocused();
        await clear.tap();
        await expect(root.getByTestId('updates')).toHaveText('1');
        await expect(clear).toBeVisible();
        await expect(list.getByRole('option', { selected: true })).toHaveCount(1);
        await expect(owner).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(list).toHaveCount(0);
        await expect(trigger).toBeFocused();
      });
    }
  });

  for (const [label, role] of selects) {
    test(`${label} returns focus only when its focused clear button disappears`, async ({ mount, page }) => {
      const root = await mount(story);
      const trigger = root.getByRole(role, { name: label, exact: true });
      const clear = root.getByRole('button', { name: `Clear ${label}` });

      for (const change of [{ locked: true }, { empty: true }, { clearable: false }]) {
        await trigger.focus();
        await page.keyboard.press('Tab');
        await expect(clear).toBeFocused();
        await root.update(change);
        await expect(clear).toHaveCount(0);
        await expect(trigger).toBeFocused();
        await root.update({});
      }

      const after = root.getByRole('button', { name: 'After' });
      await clear.focus();
      await after.focus();
      await root.update({ empty: true });
      await expect(clear).toHaveCount(0);
      await expect(after).toBeFocused();

      await root.update({});
      await clear.focus();
      await root.update({ disabled: true });
      await expect(clear).toHaveCount(0);
      await expect(trigger).toBeDisabled();
      await expect(trigger).not.toBeFocused();
    });
  }
});
