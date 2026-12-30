import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator } from '@playwright/test';

const story = 'collections/components/DrListbox/DrListboxGallery';

async function expectActive(owner: Locator, option: Locator) {
  await expect(option).toHaveAttribute('id', /.+/);
  await expect(owner).toHaveAttribute('aria-activedescendant', await option.getAttribute('id') ?? '');
}

test.describe('DrListbox Gallery', () => {
  test('Tab has a single stop, navigation is independent from selection and typeahead wraps', async ({ mount, page }) => {
    const root = await mount(story);
    const list = root.getByRole('listbox', { name: 'Session format' });
    const options = list.getByRole('option');
    const clear = root.getByRole('button', { name: 'Clear format' });
    await clear.press('Shift+Tab');
    await expect(list).toBeFocused();
    await expectActive(list, options.nth(1));
    await page.keyboard.press('End');
    await expectActive(list, options.last());
    await page.keyboard.press('ArrowDown');
    await expectActive(list, options.first());
    await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.type('re');
    await expectActive(list, options.nth(2));
    await page.keyboard.press('Enter');
    await expect(options.nth(2)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await page.keyboard.press('Space');
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Tab');
    await expect(clear).toBeFocused();
    await clear.click();
    await expect(list.getByRole('option', { selected: true })).toHaveCount(0);
  });

  test('groups preserve row identity and locked choices never become actionable', async ({ mount, page }) => {
    const root = await mount(story);
    const list = root.getByRole('listbox', { name: 'Review team' });
    const owner = list.getByRole('option', { name: /Maya/ });
    const sam = list.getByRole('option', { name: /Sam/ });
    const alex = list.getByRole('option', { name: /Alex/ });
    const away = list.getByRole('option', { name: /Leah/ });
    const noah = list.getByRole('option', { name: /Noah/ });
    const samId = await sam.getAttribute('id');
    const design = list.getByRole('group', { name: /Design/ });
    const label = await design.getAttribute('aria-labelledby');
    await expect(list).toHaveAttribute('aria-multiselectable', 'true');
    await expect(design.getByRole('option')).toHaveCount(2);
    await expect(list.getByRole('checkbox', { includeHidden: true })).toHaveCount(0);
    await expect(owner.locator('.DrCheckboxBase')).toHaveAttribute('aria-hidden', 'true');
    await expect(owner).toBeDisabled();
    await expect(away).toBeDisabled();
    await owner.dispatchEvent('click');
    await away.dispatchEvent('click');
    await expect(owner).toHaveAttribute('aria-selected', 'true');
    await expect(away).toHaveAttribute('aria-selected', 'false');
    await list.focus();
    await expectActive(list, sam);
    await page.keyboard.press('ArrowDown');
    await expectActive(list, noah);
    await page.keyboard.press('Space');
    await expect(noah).toHaveAttribute('aria-selected', 'true');
    await expect(alex).toBeDisabled();
    await alex.dispatchEvent('click');
    await expect(alex).toHaveAttribute('aria-selected', 'false');
    await page.keyboard.press('ArrowDown');
    await expectActive(list, sam);
    await page.keyboard.press('Enter');
    await expect(alex).toBeEnabled();
    await alex.click();
    await expect(alex).toHaveAttribute('aria-selected', 'true');
    await root.getByRole('button', { name: 'Reverse & reload' }).click();
    await expect(list.getByRole('group').first()).toHaveAccessibleName(/Engineering/);
    await expect(design).toHaveAttribute('aria-labelledby', label ?? '');
    await expect(sam).toHaveAttribute('id', samId ?? '');
    await expect(alex).toHaveAttribute('aria-selected', 'true');
    await root.getByRole('button', { name: 'Reset team' }).click();
    await expect(list.getByRole('option', { selected: true })).toHaveCount(1);
    await expect(owner).toHaveAttribute('aria-selected', 'true');
  });

  for (const width of [390, 1080]) {
    test(`button and panel share focus and selection at ${width}px`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 800 });
      const root = await mount(story);
      const room = root.getByRole('button', { name: /Room ·/ });
      const list = page.getByRole('listbox', { name: 'Meeting room' });
      await room.press('ArrowDown');
      await expect(list).toBeFocused();
      await expectActive(list, list.getByRole('option', { name: 'Maple' }));
      await expect(page.getByRole('dialog')).toHaveCount(width === 390 ? 1 : 0);
      await page.keyboard.press('Enter');
      await expect(room).toBeFocused();
      await expect(room).toHaveAccessibleName(/Maple/);
      await expect(list).toHaveCount(0);
      await room.click();
      await expect(list).toBeFocused();
      await list.getByRole('option', { selected: true }).click();
      await expect(list).toHaveCount(0);
      await expect(room).toBeFocused();

      const topics = root.getByRole('button', { name: /Topics ·/ });
      const menu = page.getByRole('listbox', { name: 'Topics' });
      await topics.press('Enter');
      await expect(menu).toBeFocused();
      await page.keyboard.press('Space');
      await expect(menu.getByRole('option', { selected: true })).toHaveCount(0);
      await menu.getByRole('option').last().click();
      await expect(menu).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(topics).toBeFocused();
      await expect(menu).toHaveCount(0);
      await topics.press('Enter');
      await expect(menu).toBeFocused();
      await expectActive(menu, menu.getByRole('option').last());
      await expect(menu.getByRole('option').last()).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('Escape');
      await expect(topics).not.toHaveAttribute('aria-controls');
    });
  }

  test('editable combobox keeps caret, IME and focus while results change', async ({ mount, page }) => {
    const root = await mount(story);
    const input = root.getByRole('combobox', { name: 'Find a city' });
    const list = page.getByRole('listbox', { name: 'Matching cities' });
    await input.press('ArrowUp');
    await expect(list).toBeVisible();
    await expect(list).toHaveAttribute('tabindex', '-1');
    await expect(list).not.toHaveAttribute('aria-activedescendant');
    await expect(input).toHaveAttribute('aria-controls', await list.getAttribute('id') ?? '');
    await expectActive(input, list.getByRole('option').last());
    await input.fill('Lo');
    await expectActive(input, list.getByRole('option', { name: 'London' }));
    await input.press('Home');
    await input.press('ArrowRight');
    await input.press('Space');
    await expect(input).toHaveValue('L o');
    await expect(list.getByRole('option')).toHaveCount(0);
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await input.press('Backspace');
    await expect(list.getByRole('option')).toHaveCount(2);
    await input.dispatchEvent('compositionstart');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    await input.dispatchEvent('compositionend');
    await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
    await input.dispatchEvent('keydown', { key: 'ArrowDown', keyCode: 229 });
    await expectActive(input, list.getByRole('option', { name: 'London' }));
    await page.keyboard.press('ArrowDown');
    await expectActive(input, list.getByRole('option', { name: 'Oslo' }));
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('Oslo');
    await expect(input).toBeFocused();
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await input.fill('Dub');
    await list.getByRole('option').click();
    await expect(input).toHaveValue('Dublin');
    await expect(input).toBeFocused();
    await input.press('ArrowDown');
    await expect(list).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(list).toHaveCount(0);
    await expect(input).not.toBeFocused();
  });
});
