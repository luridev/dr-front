import { places } from '@/forms/components/DrAutocomplete/DrAutocompleteContract/config.support';
import { pasteInput, readSelection, selectInputRange } from '@/forms/components/DrInput/DrInputMasking/playwright.support';
import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator } from '@playwright/test';

const story = 'forms/components/DrAutocomplete/DrAutocompleteContract/DrAutocompleteContract';
const label = { name: 'Arrival city' };

async function expectActive(input: Locator, option: Locator) {
  await expect(option).toBeVisible();
  await expect(input).toHaveAttribute('aria-activedescendant', await option.getAttribute('id') ?? '');
  await expect(option.locator('[data-active]')).toHaveAttribute('data-active', 'true');
  await expect(option).toHaveAttribute('aria-selected', 'false');
  await expect(input).toBeFocused();
}

async function expectClosed(input: Locator) {
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(input).not.toHaveAttribute('aria-controls');
  await expect(input).not.toHaveAttribute('aria-activedescendant');
}

async function finishComposition(input: Locator) {
  await input.dispatchEvent('compositionend', { data: 'n' });

  await input.evaluate((element: HTMLInputElement) => {
    element.value = 'Lon';
    element.dispatchEvent(new InputEvent('input', { data: 'n' }));
  });
}

test.describe('DrAutocomplete', () => {
  test('links the field and list, keeps free text and only commits an explicit choice', async ({ mount, page }) => {
    const root = await mount(story);
    const input = root.getByRole('combobox', label);
    const list = page.getByRole('listbox', label);
    const options = list.getByRole('option');
    await expectClosed(input);
    await expect(input).toHaveAccessibleDescription('Start typing Check the city');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAttribute('aria-autocomplete', 'list');
    await expect(input).toHaveAttribute('autocomplete', 'off');
    await expect(root.locator('.CustomField [data-field]')).toHaveAttribute('data-field', await input.getAttribute('id') ?? '');
    await root.getByRole('button', { name: 'Focus city' }).click();
    await expect(list).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).toHaveAttribute('aria-controls', await list.getAttribute('id') ?? '');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(options).toHaveCount(4);
    await input.fill('Lo');
    await expect(options).toHaveCount(3);
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await input.press('Enter');
    await expectClosed(input);
    await expect(root.getByTestId('submitted')).toHaveText('1');
    await expect(root.getByTestId('changes')).toHaveText('["Lo"]');

    await input.press('ArrowDown');
    await expectActive(input, options.first());
    await expect(options.nth(1)).toHaveAttribute('aria-disabled', 'true');
    await input.press('ArrowDown');
    await expectActive(input, options.last());
    await expect(input).toHaveValue('Lo');
    await input.press('Enter');
    await expectClosed(input);
    await expect(input).toBeFocused();
    await expect(root.getByTestId('changes')).toHaveText('["Lo","London"]');
    await expect(root.getByTestId('submitted')).toHaveText('1');
    await input.press('ArrowUp');
    await expectActive(input, options.last());
    await expect(list.getByRole('option', { selected: true })).toHaveCount(0);
    await input.press('Escape');
    await expectClosed(input);
    await expect(input).toHaveValue('London');
  });

  for (const [decision, props, value] of [['accepted', {}, 'London'], ['rejected', { response: 'reject' }, 'Lo']] as const) {
    test(`holding Enter confirms once without submitting after the choice is ${decision}`, async ({ mount, page }) => {
      const root = await mount(story);
      const input = root.getByRole('combobox', label);
      const submitted = root.getByTestId('submitted');
      await input.fill('Lo');
      await root.update(props);
      await input.press('ArrowDown');
      await expectActive(input, page.getByRole('option').first());
      await page.keyboard.down('Enter');
      await expectClosed(input);
      await page.keyboard.down('Enter');
      await page.keyboard.down('Enter');
      await page.keyboard.up('Enter');
      await expect(input).toBeFocused();
      await expect(input).toHaveValue(value);
      await expect(root.getByTestId('changes')).toHaveText('["Lo","London"]');
      await expect(submitted).toHaveText('0');
      await page.keyboard.press('Enter');
      await expect(submitted).toHaveText('1');
    });
  }

  test('retyping the selected text clears the active suggestion without emitting a duplicate', async ({ mount, page }) => {
    const root = await mount(story);
    const input = root.getByRole('combobox', label);
    await input.press('L');
    await input.press('ArrowDown');
    await expectActive(input, page.getByRole('option').first());
    await input.press('Control+a');
    await input.press('L');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await input.press('Enter');
    await expectClosed(input);
    await expect(input).toHaveValue('L');
    await expect(root.getByTestId('changes')).toHaveText('["L"]');
    await expect(root.getByTestId('submitted')).toHaveText('1');
  });

  test('retyping after Escape reopens the list and pasting the same text also resets navigation', async ({ mount, page }) => {
    const root = await mount(story);
    const input = root.getByRole('combobox', label);
    await input.press('L');
    await input.press('Escape');
    await expectClosed(input);
    await input.press('Control+a');
    await input.press('L');
    await expect(page.getByRole('listbox', label)).toBeVisible();
    await input.press('ArrowDown');
    await expectActive(input, page.getByRole('option').first());
    await input.press('Control+a');
    await pasteInput(input, 'L');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(root.getByTestId('changes')).toHaveText('["L"]');
  });

  test('resets navigation on edits, supports arbitrary queries, clipboard and text keys', async ({ mount, page }) => {
    const root = await mount(story);
    const input = root.getByRole('combobox', label);
    const list = page.getByRole('listbox');
    await input.fill('Lo');
    await input.press('ArrowDown');
    await input.press('End');
    await input.press('ArrowLeft');
    await input.press('ArrowRight');
    expect(await readSelection(input)).toStrictEqual([2, 2]);
    await input.press('Home');
    await input.press('Space');
    await expectClosed(input);
    await expect(input).toHaveValue(' Lo');
    await input.press('Backspace');
    await expect(list).toBeVisible();
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await input.press('ArrowDown');
    await input.press('ArrowRight');
    await input.press('n');
    await expect(input).toHaveValue('Lno');
    await expectClosed(input);

    await selectInputRange(input, 1, 2);
    await pasteInput(input, 'is b');
    await expect(input).toHaveValue('Lis bo');
    expect(await readSelection(input)).toStrictEqual([5, 5]);
    await input.fill('LIS');
    await expect(list.getByRole('option')).toHaveCount(1);
    await expect(list.locator('[data-position]')).toHaveAttribute('data-position', '3');
    await input.press('ArrowDown');
    await input.press('Backspace');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(list).toBeVisible();
    await input.fill('lis');
    await selectInputRange(input, 0, 2);
    await input.press('ArrowDown');
    await input.press('Escape');
    expect(await readSelection(input)).toStrictEqual([0, 2]);
    await input.fill('Нью Йорк');
    await input.press('Enter');
    await expect(root.getByTestId('value')).toHaveText('Нью Йорк');
    await input.blur();
    await root.getByRole('button', { name: 'Reset city' }).click();
    await expect(input).toBeFocused();
    await expect(list.getByRole('option')).toHaveCount(4);
  });

  test('preserves active identity on reload and drops it on removal, disable or an external edit', async ({ mount, page }) => {
    const root = await mount(story, { external: true });
    const input = root.getByRole('combobox', label);
    const options = page.getByRole('option');
    await input.fill('Custom');
    await input.press('ArrowDown');
    await expectActive(input, options.first());
    const id = await input.getAttribute('aria-activedescendant');
    const items = places.toReversed().map((place) => ({ ...place, name: `${place.name} office` }));
    await root.update({ external: true, items });
    await expectActive(input, options.last());
    await expect(input).toHaveAttribute('aria-activedescendant', id ?? '');
    await expect(options.last()).toContainText('London office');
    await root.update({ external: true, items: items.slice(0, 2) });
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await input.press('ArrowUp');
    await expectActive(input, options.last());
    await root.update({ external: true, items: items.map((item) => ({ ...item, locked: true })) });
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(options).toHaveCount(4);
    await input.press('ArrowDown');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await root.update({ external: true });
    await input.press('ArrowDown');
    await expectActive(input, options.first());
    await root.update({ external: true, value: 'New' });
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(input).toHaveValue('New');
    await root.update({ external: true, value: 'New', items: [] });
    await expectClosed(input);
    await root.update({ external: true, value: 'Next' });
    await expectClosed(input);
    await expect(root.getByTestId('changes')).toHaveText('["Custom"]');
  });

  test('Tab, Shift+Tab, blur and disabled states dismiss without stealing focus', async ({ mount, page }) => {
    const root = await mount(story, { value: 'Lo' });
    const input = root.getByRole('combobox', label);
    const clear = root.getByRole('button', { name: 'Reset city' });
    await input.focus();
    await input.press('ArrowDown');
    await input.press('Tab');
    await expect(clear).toBeFocused();
    await expectClosed(input);
    await page.keyboard.press('Shift+Tab');
    await expect(input).toBeFocused();
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Shift+Tab');
    await expect(root.getByRole('button', { name: 'Focus city' })).toBeFocused();
    await expectClosed(input);
    await input.focus();
    await input.blur();
    await expectClosed(input);
    await expect(input).not.toBeFocused();
    await input.focus();
    await root.update({ value: 'Lo', readonly: true });
    await expectClosed(input);
    await input.press('ArrowDown');
    await expectClosed(input);
    await expect(clear).toHaveCount(0);
    await root.update({ value: 'Lo' });
    await expectClosed(input);
    await input.press('ArrowDown');
    await expect(page.getByRole('listbox')).toBeVisible();
    await root.update({ value: 'Lo', disabled: true });
    await expectClosed(input);
    await expect(input).toBeDisabled();
    await expect(root.getByTestId('changes')).toHaveText('[]');
  });

  test('respects cancelled keys, rejected edits, choice and clear, and transformed input', async ({ mount, page }) => {
    const root = await mount(story, { value: 'Lo', response: 'reject', cancelKeys: true });
    const input = root.getByRole('combobox', label);
    const options = page.getByRole('option');
    await input.focus();
    await input.press('ArrowDown');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await root.update({ value: 'Lo', response: 'reject' });
    await input.fill('Other');
    await expect(input).toHaveValue('Lo');
    await expect(options).toHaveCount(3);
    const disabled = options.nth(1);
    await expect(disabled).toBeDisabled();

    const point = await disabled.evaluate((element) => {
      const rect = element.getBoundingClientRect();

      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    });

    await page.mouse.click(point.x, point.y);
    await expect(options).toHaveCount(3);
    await options.last().click();
    await expect(input).toHaveValue('Lo');
    await expect(input).toBeFocused();
    await expectClosed(input);
    await root.getByRole('button', { name: 'Reset city' }).click();
    await expect(input).toHaveValue('Lo');
    await expect(root.getByTestId('changes')).toHaveText('["Other","London",""]');
    await root.update({ value: 'Lo', response: 'upper' });
    await input.fill('li');
    await expect(input).toHaveValue('LI');
    await expect(options).toHaveCount(1);
    await options.first().click();
    await expect(input).toHaveValue('LISBON');
    await expectClosed(input);
  });

  test('keeps composition keys with the editor and honours the accepted text after compositionend', async ({ mount, page }) => {
    const root = await mount(story, { external: true });
    const input = root.getByRole('combobox', label);
    await input.focus();
    await input.dispatchEvent('compositionstart');
    await input.press('ArrowUp');
    await input.press('ArrowDown');
    await input.press('Escape');
    await input.dispatchEvent('keydown', { key: 'Enter' });
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(page.getByRole('listbox')).toBeVisible();

    await input.evaluate(async (element: HTMLInputElement) => {
      element.value = '東';
      element.dispatchEvent(new InputEvent('input', { data: '東', isComposing: true }));
      await Promise.resolve();
      element.value = '東京';
      element.dispatchEvent(new CompositionEvent('compositionend', { data: '東京' }));
      await Promise.resolve();
      element.dispatchEvent(new InputEvent('input', { data: '東京' }));
    });

    await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
    await input.dispatchEvent('keydown', { key: 'Escape', keyCode: 229 });
    await expect(page.getByRole('listbox')).toBeVisible();
    await expect(root.getByTestId('changes')).toHaveText('["東","東京"]');
    await input.press('ArrowDown');
    await expectActive(input, page.getByRole('option').first());
    await input.press('Escape');
    await expectClosed(input);
    const trimmed = root.getByRole('combobox', { name: 'Trimmed' });
    await trimmed.fill('New');
    await trimmed.press('ArrowDown');
    await expect(trimmed).toHaveAttribute('aria-activedescendant', /.+/u);
    await trimmed.press('Space');
    await expect(trimmed).toHaveValue('New ');
    await expect(trimmed).not.toHaveAttribute('aria-activedescendant');
    await trimmed.clear();
    await trimmed.pressSequentially('Нью Йорк ');
    await expect(trimmed).toHaveValue('Нью Йорк ');
    await expect(root.getByTestId('trimmed')).toHaveText('Нью Йорк');
    await trimmed.blur();
    await expect(trimmed).toHaveValue('Нью Йорк');
  });

  test('a final IME input delivered after blur updates the model without taking focus back', async ({ mount }) => {
    const root = await mount(story);
    const input = root.getByRole('combobox', label);
    const save = root.getByRole('button', { name: 'Save' });
    await input.fill('Lo');
    await input.dispatchEvent('compositionstart');
    await save.focus();
    await finishComposition(input);
    await expect(root.getByTestId('value')).toHaveText('Lon');
    await expectClosed(input);
    await expect(save).toBeFocused();
  });

  test('a late IME input preserves focus on the clear button and its keyboard action', async ({ mount, page }) => {
    const root = await mount(story);
    const input = root.getByRole('combobox', label);
    const clear = root.getByRole('button', { name: 'Reset city' });
    await input.fill('Lo');
    await input.dispatchEvent('compositionstart');
    await page.keyboard.press('Tab');
    await expect(clear).toBeFocused();
    await expectClosed(input);
    await finishComposition(input);
    await expect(root.getByTestId('changes')).toHaveText('["Lo","Lon"]');
    await expectClosed(input);
    await expect(clear).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('');
    await expect(page.getByRole('option')).toHaveCount(4);
    await expect(root.getByTestId('changes')).toHaveText('["Lo","Lon",""]');
  });

  test('a late IME input preserves focus on an action in the end slot', async ({ mount }) => {
    const root = await mount(story);
    const input = root.getByRole('combobox', label);
    const action = root.getByRole('button', { name: 'Local' });
    await input.fill('Lo');
    await input.dispatchEvent('compositionstart');
    await action.focus();
    await finishComposition(input);
    await expect(root.getByTestId('value')).toHaveText('Lon');
    await expectClosed(input);
    await expect(action).toBeFocused();
  });

  test('an immediate focus change by the parent wins over opening and closing requests', async ({ mount }) => {
    const root = await mount(story, { response: 'advance' });
    const input = root.getByRole('combobox', label);
    const save = root.getByRole('button', { name: 'Save' });
    await input.fill('Lo');
    await expect(save).toBeFocused();
    await expectClosed(input);
    await expect(root.getByTestId('blurred')).toHaveText('Lo');
    await input.focus();
    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(save).toBeFocused();
    await expectClosed(input);
    await expect(input).toHaveValue('London');
  });

  test('preserves the input paste limit, rapid edits and clearing with the list open', async ({ mount, page }) => {
    const root = await mount(story, { maxLength: 4 });
    const input = root.getByRole('combobox', label);
    await input.focus();
    await pasteInput(input, 'Paris');
    await expect(root.getByTestId('limit')).toHaveText('4');
    await expect(input).toHaveValue('');
    await input.pressSequentially('Lon');
    await input.press('ArrowUp');
    await root.getByRole('button', { name: 'Reset city' }).click();
    await expect(input).toBeFocused();
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(page.getByRole('option')).toHaveCount(4);
    await expect(root.getByTestId('changes')).toHaveText('["L","Lo","Lon",""]');
  });
});
