import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator } from '@playwright/test';

const story = 'forms/components/DrRadioGroup/DrRadioGroupGallery';

async function expectSelection(component: Locator, index: number) {
  const group = component.getByRole('radiogroup', { name: 'Values', exact: true });
  const radios = group.getByRole('radio');
  const slots = group.getByTestId('value-slot');
  await expect(radios).toHaveCount(2);
  await expect(slots).toHaveCount(2);

  for (const position of [0, 1]) {
    await expect(radios.nth(position)).toBeChecked({ checked: position === index });
    await expect(slots.nth(position)).toHaveAttribute('data-checked', String(position === index));
  }

  await expect(component.getByTestId('value-model')).toHaveAttribute('data-selected-index', String(index));
}

test.describe('DrRadioGroupGallery', () => {
  test('independent radio groups retain native names, arrow selection and Tab navigation', async ({ mount, page }) => {
    const component = await mount(story);
    const row = component.getByRole('radiogroup', { name: 'Row', exact: true });
    const column = component.getByRole('radiogroup', { name: 'Column', exact: true });
    const rowRadios = row.getByRole('radio');
    const columnRadios = column.getByRole('radio');
    await expect(rowRadios.first()).toHaveAttribute('name', /.+/);
    await expect(columnRadios.first()).toHaveAttribute('name', /.+/);
    await expect(rowRadios.first()).not.toHaveAttribute('name', await columnRadios.first().getAttribute('name') ?? '');

    await rowRadios.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(rowRadios.nth(1)).toBeChecked();
    await expect(rowRadios.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(rowRadios.first()).toBeChecked();
    await expect(rowRadios.first()).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(rowRadios.nth(1)).toBeChecked();
    await expect(rowRadios.nth(1)).toBeFocused();
    await expect(columnRadios.nth(1)).toBeChecked();

    await page.keyboard.press('Tab');
    await expect(columnRadios.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(columnRadios.last()).toBeChecked();
    await expect(columnRadios.last()).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(columnRadios.nth(1)).toBeChecked();
    await expect(columnRadios.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(columnRadios.last()).toBeChecked();
    await expect(columnRadios.last()).toBeFocused();
    await expect(rowRadios.nth(1)).toBeChecked();
    await page.keyboard.press('Shift+Tab');
    await expect(rowRadios.nth(1)).toBeFocused();
    await expect(component.getByText('Row: Pickup point · Column: In store', { exact: true })).toBeVisible();

    await rowRadios.first().press('Space');
    await expect(rowRadios.first()).toBeChecked();
    await expect(component.getByText('Row: Courier · Column: In store', { exact: true })).toBeVisible();

    const disabled = component.getByRole('radiogroup', { name: 'Disabled', exact: true });

    for (const radio of await disabled.getByRole('radio').all()) {
      await expect(radio).toBeDisabled();
    }
  });

  test('radio values distinguish numbers from strings without coercion', async ({ mount }) => {
    const component = await mount(story, { values: 'mixed' });

    await expectSelection(component, 0);
    await component.getByRole('radiogroup', { name: 'Values', exact: true }).getByRole('radio').nth(1).click();
    await expectSelection(component, 1);
    await expect(component.getByTestId('value-model')).toHaveAttribute('data-received-index', '1');
    await expect(component.getByTestId('value-model')).toHaveAttribute('data-updates', '1');
  });

  test('raw objects match a ref model without conflating equal copies across model and collection changes', async ({ mount }) => {
    const component = await mount(story, { values: 'objects' });
    const radios = component.getByRole('radiogroup', { name: 'Values', exact: true }).getByRole('radio');
    const model = component.getByTestId('value-model');

    await expectSelection(component, 0);
    await radios.nth(1).click();
    await expectSelection(component, 1);
    await expect(model).toHaveAttribute('data-received-index', '1');
    await radios.nth(1).press('ArrowLeft');
    await expectSelection(component, 0);
    await expect(model).toHaveAttribute('data-received-index', '0');

    await component.update({ values: 'objects', operation: 'clone-model' });
    await expectSelection(component, -1);
    await component.update({ values: 'objects', operation: 'select-first' });
    await expectSelection(component, 0);
    await component.update({ values: 'objects', operation: 'replace-items' });
    await expectSelection(component, -1);
    await component.update({ values: 'objects', operation: 'select-last-async' });
    await expectSelection(component, 1);
    await expect(model).toHaveAttribute('data-updates', '2');
  });

  for (const response of ['reject', 'clone'] as const) {
    test(`radio selection follows the final model when the parent responds with ${response}`, async ({ mount }) => {
      const component = await mount(story, { values: 'objects', response });

      await component.getByRole('radiogroup', { name: 'Values', exact: true }).getByRole('radio').nth(1).click();
      await expectSelection(component, response === 'reject' ? 0 : -1);
      await expect(component.getByTestId('value-model')).toHaveAttribute('data-received-index', '1');
      await expect(component.getByTestId('value-model')).toHaveAttribute('data-updates', '1');
      await expect(component.getByRole('radiogroup', { name: 'Column', exact: true }).getByRole('radio').nth(1)).toBeChecked();

      await component.update({ values: 'objects', response, operation: 'select-last-async' });
      await expectSelection(component, 1);
    });
  }

  test('pending synchronization uses the current collection after reordering and rapid changes', async ({ mount }) => {
    const component = await mount(story, { values: 'objects', response: 'reverse' });
    const group = component.getByRole('radiogroup', { name: 'Values', exact: true });

    await group.getByRole('radio').nth(1).click();
    await expectSelection(component, 0);

    await group.evaluate((element) => {
      const inputs = element.querySelectorAll<HTMLInputElement>('input[type="radio"]');
      inputs.item(1).click();
      inputs.item(0).click();
    });

    await expectSelection(component, 0);
    await expect(component.getByTestId('value-model')).toHaveAttribute('data-updates', '3');
  });

  test('unmount during change leaves the other groups intact', async ({ mount, page }) => {
    const errors: Array<string> = [];

    page.on('pageerror', (error) => errors.push(error.message));

    const component = await mount(story, { values: 'objects', response: 'unmount' });
    const group = component.getByRole('radiogroup', { name: 'Values', exact: true });

    await group.getByRole('radio').nth(1).click();
    await expect(group).toHaveCount(0);
    await expect(component.getByTestId('value-model')).toHaveAttribute('data-updates', '1');
    await expect(component.getByRole('radiogroup', { name: 'Column', exact: true }).getByRole('radio').nth(1)).toBeChecked();
    expect(errors).toEqual([]);
  });
});
