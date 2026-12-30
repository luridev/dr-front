import { pasteInput, readSelection, selectInputRange } from '@/forms/components/DrInput/DrInputMasking/playwright.support';
import { expect, test } from '~/tests/playwright/fixtures';

const story = 'forms/components/DrInputBase/DrInputBaseEditing/DrInputBaseEditing';

test.describe('DrInput and DrInputBase editing', () => {
  test('plain models keep the entire string including leading and trailing spaces', async ({ mount }) => {
    const root = await mount(story);
    const model = root.getByRole('textbox', { name: 'Model' });
    const base = root.getByRole('textbox', { name: 'Plain' });

    for (const input of [model, base]) {
      await input.fill('');
      await input.pressSequentially('  Нью Йорк  ');
      await input.blur();
      await expect(model).toHaveValue('  Нью Йорк  ');
      await expect(base).toHaveValue('  Нью Йорк  ');
    }
  });

  test('v-model.trim keeps word separators and trims the edges when editing ends', async ({ mount }) => {
    const root = await mount(story);
    const model = root.getByRole('textbox', { name: 'Model' });

    for (const name of ['Field', 'Base']) {
      const input = root.getByRole('textbox', { name });

      await input.fill('');
      await input.pressSequentially('Нью');
      await input.press('Space');
      await expect(input).toHaveValue('Нью ');
      await expect(model).toHaveValue('Нью');

      await input.pressSequentially('Йорк');
      await expect(input).toHaveValue('Нью Йорк');
      await expect(model).toHaveValue('Нью Йорк');

      await input.pressSequentially('  ');
      await expect(input).toHaveValue('Нью Йорк  ');
      await expect(model).toHaveValue('Нью Йорк');

      await selectInputRange(input, 0);
      await input.press('Space');
      await expect(input).toHaveValue(' Нью Йорк  ');
      expect(await readSelection(input)).toStrictEqual([1, 1]);
      await input.blur();
      await expect(input).toHaveValue('Нью Йорк');
    }
  });

  test('a trimmed edit survives deletion and paste until a distinct external update', async ({ mount }) => {
    const root = await mount(story);
    const input = root.getByRole('textbox', { name: 'Field' });
    const model = root.getByRole('textbox', { name: 'Model' });

    await input.fill('New York');
    await selectInputRange(input, 4, 8);
    await input.press('Backspace');
    await expect(model).toHaveValue('New');
    await expect(input).toHaveValue('New ');

    await pasteInput(input, 'York ');
    await expect(model).toHaveValue('New York');
    await expect(input).toHaveValue('New York ');

    await root.getByRole('button', { name: 'Reset' }).click();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('Paris');
  });

  test('consumer transformations and rejections apply immediately without a modifier', async ({ mount }) => {
    const root = await mount(story);
    const model = root.getByRole('textbox', { name: 'Model' });

    for (const name of ['Filtered', 'Computed']) {
      const input = root.getByRole('textbox', { name });

      await input.fill('  New  ');
      await expect(input).toHaveValue('New');
      await input.press('End');
      await input.press('Space');
      await expect(input).toHaveValue('New');
      await input.pressSequentially('York');
      await expect(model).toHaveValue('NewYork');
    }

    const filtered = root.getByRole('textbox', { name: 'Filtered' });

    await filtered.fill('');
    await filtered.pressSequentially('A1b');
    await expect(filtered).toHaveValue('Ab');
    await expect(model).toHaveValue('Ab');
  });
});
