import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator } from '@playwright/test';

const selectStoryId = 'forms/components/DrSelect/DrSelectGallery';

async function expectValueSelection(trigger: Locator, list: Locator, index: number) {
  const options = list.getByRole('option');
  const slots = list.getByTestId('value-slot');
  await expect(trigger.getByTestId('value-slot')).toHaveAttribute('data-index', String(index));
  await expect(options).toHaveCount(2);
  await expect(slots).toHaveCount(2);

  for (const position of [0, 1]) {
    const selected = String(position === index);
    await expect(options.nth(position)).toHaveAttribute('aria-selected', selected);
    await expect(slots.nth(position)).toHaveAttribute('data-selected', selected);
  }
}

async function expectValueActive(list: Locator, focus: Locator, index: number) {
  await expect(focus).toHaveAttribute('aria-activedescendant', await list.getByRole('option').nth(index).getAttribute('id') ?? '');
  await expect(list.getByTestId('value-slot').nth(index)).toHaveAttribute('data-active', 'true');
}

test.describe('DrSelectGallery', () => {
  for (const [mode, width] of [['desktop', 561], ['mobile', 560]] as const) {
    test(`${mode} opening, wrapping and confirming the current item do not propose a new value`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 844 });
      const root = await mount(selectStoryId, { values: 'mixed' });
      const trigger = root.getByRole('combobox', { name: 'Values', includeHidden: true });
      const list = page.getByRole('listbox', { name: 'Values' });
      const focus = mode === 'mobile' ? list : trigger;
      const model = root.getByTestId('value-model');

      await trigger.scrollIntoViewIfNeeded();

      for (const [key, index] of [
        ['ArrowDown', 1], ['ArrowUp', 1], ['Home', 0], ['End', 1], ['Space', 0], ['Enter', 0],
      ] as const) {
        await trigger.press(key);
        await expect(focus).toBeFocused();
        await expectValueActive(list, focus, index);
        await page.keyboard.press('End');
        await page.keyboard.press('ArrowDown');
        await expectValueActive(list, focus, 0);
        await page.keyboard.press('ArrowUp');
        await expectValueActive(list, focus, 1);
        await page.keyboard.press('Home');
        await page.keyboard.press('Enter');
        await expect(list).toHaveCount(0);
        await expect(trigger).toBeFocused();
        await expect(model).toHaveAttribute('data-updates', '0');
      }

      await root.update({ values: 'mixed', operation: 'select-last' });
      await trigger.press('ArrowDown');
      await expectValueActive(list, focus, 0);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    });

    test(`${mode} Select follows a rejected or transformed parent model when reopened`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 844 });
      const component = await mount(selectStoryId, { values: 'objects', response: 'reject' });
      const trigger = component.getByRole('combobox', { name: 'Values', exact: true, includeHidden: true });
      const list = page.getByRole('listbox', { name: 'Values', exact: true });
      const focus = mode === 'mobile' ? list : trigger;
      const model = component.getByTestId('value-model');

      await trigger.scrollIntoViewIfNeeded();

      for (const [response, expectedIndex, updates] of [['reject', 0, '1'], ['clone', -1, '2']] as const) {
        await component.update({ values: 'objects', response });
        await trigger.press('Enter');
        await expectValueSelection(trigger, list, 0);
        await list.getByRole('option').nth(1).click();
        await expect(list).toHaveCount(0);
        await expect(trigger).toBeFocused();
        await expect(model).toHaveAttribute('data-received-index', '1');
        await expect(model).toHaveAttribute('data-updates', updates);
        await expect(model).toHaveAttribute('data-selected-index', String(expectedIndex));
        await expect(trigger.getByTestId('value-slot')).toHaveAttribute('data-index', String(expectedIndex));

        await trigger.press('Enter');
        await expect(focus).toBeFocused();
        await expectValueSelection(trigger, list, expectedIndex);
        await expectValueActive(list, focus, 0);
        await expect(model).toHaveAttribute('data-updates', updates);
        await page.keyboard.press('Escape');
        await expect(list).toHaveCount(0);
      }

      await component.update({ values: 'objects', operation: 'select-last' });
      await trigger.press('Enter');
      await expectValueSelection(trigger, list, 1);
      await expectValueActive(list, focus, 1);
      await expect(model).toHaveAttribute('data-updates', '2');
    });

    test(`${mode} Select matches a ref model to raw objects across selection and external updates`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 844 });
      const component = await mount(selectStoryId, { values: 'objects' });
      const trigger = component.getByRole('combobox', { name: 'Values', exact: true, includeHidden: true });
      const list = page.getByRole('listbox', { name: 'Values', exact: true });
      const focus = mode === 'mobile' ? list : trigger;
      const model = component.getByTestId('value-model');

      await trigger.scrollIntoViewIfNeeded();
      await trigger.press('Enter');
      await expect(focus).toBeFocused();
      await expectValueSelection(trigger, list, 0);
      await expectValueActive(list, focus, 0);
      await list.getByRole('option').nth(1).click();
      await expect(list).toHaveCount(0);
      await expect(trigger.getByTestId('value-slot')).toHaveAttribute('data-index', '1');
      await expect(trigger.getByTestId('value-slot')).toHaveAttribute('data-selected', 'true');
      await expect(model).toHaveAttribute('data-selected-index', '1');
      await expect(model).toHaveAttribute('data-received-index', '1');
      await expect(model).toHaveAttribute('data-updates', '1');

      await trigger.press('Enter');
      await expectValueSelection(trigger, list, 1);
      await expectValueActive(list, focus, 1);
      await page.keyboard.press('ArrowUp');
      await expectValueActive(list, focus, 0);
      await expectValueSelection(trigger, list, 1);
      await page.keyboard.press('Enter');
      await expect(list).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(trigger.getByTestId('value-slot')).toHaveAttribute('data-index', '0');
      await expect(model).toHaveAttribute('data-received-index', '0');
      await expect(model).toHaveAttribute('data-updates', '2');

      await trigger.press('Enter');
      await component.update({ values: 'objects', operation: 'select-last' });
      await expectValueSelection(trigger, list, 1);
      await expectValueActive(list, focus, 1);
      await component.update({ values: 'objects', operation: 'clone-model' });
      await expectValueSelection(trigger, list, -1);
      await component.update({ values: 'objects', operation: 'select-first' });
      await expectValueSelection(trigger, list, 0);
      await component.update({ values: 'objects', operation: 'replace-items' });
      await expectValueSelection(trigger, list, -1);
      await expect(model).toHaveAttribute('data-updates', '2');
      await list.getByRole('option').nth(1).click();
      await expect(trigger.getByTestId('value-slot')).toHaveAttribute('data-index', '1');
      await expect(model).toHaveAttribute('data-selected-index', '1');
      await expect(model).toHaveAttribute('data-received-index', '1');
      await expect(model).toHaveAttribute('data-updates', '3');
    });
  }

  test('a custom item renders in the field and list, with public focus on the combobox', async ({ mount, page }) => {
    const root = await mount(selectStoryId);
    const trigger = root.getByRole('combobox', { name: 'Delivery', exact: true });
    await root.getByRole('button', { name: 'Focus delivery' }).click();
    await expect(trigger).toBeFocused();
    await expect(trigger).toContainText('Express');
    await page.keyboard.press('ArrowUp');
    const list = page.getByRole('listbox', { name: 'Delivery' });
    await expect(list.getByRole('option', { selected: true })).toContainText('Express');
    await page.keyboard.press('Space');
    await expect(trigger).toBeFocused();
    await expect(trigger).toContainText('Standard');
    await expect(list).toHaveCount(0);
  });

  test('holding Enter confirms a choice once and only a new press reopens the list', async ({ mount, page }) => {
    const root = await mount(selectStoryId, { values: 'mixed' });
    const trigger = root.getByRole('combobox', { name: 'Values', exact: true });
    const list = page.getByRole('listbox', { name: 'Values', exact: true });
    const model = root.getByTestId('value-model');

    await trigger.click();
    await page.keyboard.press('ArrowDown');
    await expectValueActive(list, trigger, 1);
    await page.keyboard.down('Enter');
    await expect(list).toHaveCount(0);
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');

    await expect(model).toHaveAttribute('data-updates', '1');
    await expect(model).toHaveAttribute('data-selected-index', '1');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).not.toHaveAttribute('aria-controls');
    await expect(trigger).not.toHaveAttribute('aria-activedescendant');
    await expect(list).toHaveCount(0);

    await page.keyboard.press('Enter');
    await expectValueSelection(trigger, list, 1);
    await expect(model).toHaveAttribute('data-updates', '1');
  });

  test('Select keeps numeric and string values distinct', async ({ mount, page }) => {
    await page.setViewportSize({ width: 900, height: 844 });
    const component = await mount(selectStoryId, { values: 'mixed' });
    const trigger = component.getByRole('combobox', { name: 'Values', exact: true });
    const list = page.getByRole('listbox', { name: 'Values', exact: true });

    await trigger.press('Enter');
    await expectValueSelection(trigger, list, 0);
    await list.getByRole('option').nth(1).click();
    await trigger.press('Enter');
    await expectValueSelection(trigger, list, 1);
    await expect(component.getByTestId('value-model')).toHaveAttribute('data-received-index', '1');
  });

  test('mobile Select at 560px focuses its listbox and returns the keyboard selection', async ({ mount, page }) => {
    await page.setViewportSize({ width: 560, height: 844 });
    const component = await mount(selectStoryId, { slotLabel: '' });
    const trigger = component.getByRole('combobox', { name: 'City', exact: true });
    const dialog = page.getByRole('dialog', { name: 'City', exact: true });
    const listbox = dialog.getByRole('listbox');
    await trigger.press('Enter');
    await expect(listbox).toBeFocused();
    await expect(listbox).toHaveAccessibleName('City');
    await dialog.getByRole('heading', { name: 'City', exact: true }).click();
    await page.locator('.DrOverlayLayer_top').click({ position: { x: 5, y: 5 } });
    await expect(dialog).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await listbox.focus();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(listbox).toBeFocused();
    await page.keyboard.press('ArrowDown');

    await expect(listbox).toHaveAttribute(
      'aria-activedescendant',
      await listbox.getByRole('option', { name: 'Paris', exact: true }).getAttribute('id') ?? '',
    );

    await page.keyboard.press('Space');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveText('Paris');
    await expect(component.getByText('Selected city: Paris', { exact: true })).toBeVisible();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  });

  test('desktop Select keeps focus at 561px and follows external model changes', async ({ mount, page }) => {
    await page.setViewportSize({ width: 561, height: 844 });

    const component = await mount(selectStoryId);
    const trigger = component.getByRole('combobox', { name: 'City', exact: true });
    const listbox = page.getByRole('listbox', { name: 'City', exact: true });

    await trigger.press('Enter');
    await expect(listbox).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(trigger).toBeFocused();

    await page.keyboard.press('ArrowDown');

    await expect(trigger).toHaveAttribute(
      'aria-activedescendant',
      await listbox.getByRole('option', { name: 'Paris', exact: true }).getAttribute('id') ?? '',
    );

    await expect(trigger).toBeFocused();
    await expect(component.getByText('Selected city: none', { exact: true })).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(listbox).toHaveCount(0);
    await expect(trigger).toHaveText('Paris');
    await trigger.press('Space');
    await page.keyboard.press('Home');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveText('Paris');
    await trigger.click();
    const reset = component.getByRole('button', { name: 'Reset city' });

    await reset.evaluate((button: HTMLButtonElement) => {
      button.click();
    });

    await expect(listbox).toBeVisible();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveText('Choose a city');
    await expect(listbox.getByRole('option', { selected: true })).toHaveCount(0);

    await expect(trigger).toHaveAttribute(
      'aria-activedescendant',
      await listbox.getByRole('option').first().getAttribute('id') ?? '',
    );

    await reset.click();
    await expect(listbox).toHaveCount(0);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).not.toHaveAttribute('aria-controls');
    await expect(trigger).not.toHaveAttribute('aria-activedescendant');
    const error = component.getByRole('combobox', { name: 'Error', exact: true });
    await expect(error).toHaveAttribute('aria-invalid', 'true');
    await expect(error).toHaveAccessibleDescription('Choose a delivery city.');
  });

  test('desktop Select uses the live label slot for both trigger and popup', async ({ mount, page }) => {
    await page.setViewportSize({ width: 561, height: 844 });
    const component = await mount(selectStoryId, { slotLabel: 'Delivery city' });
    const listbox = page.getByRole('listbox');

    await component.getByRole('combobox', { name: 'Delivery city', exact: true }).press('Enter');
    await expect(listbox).toHaveAccessibleName('Delivery city');
    await component.update({ slotLabel: 'Updated delivery city' });
    await expect(listbox).toHaveAccessibleName('Updated delivery city');
    await page.keyboard.press('Escape');
    await expect(component.getByRole('combobox', { name: 'Updated delivery city', exact: true })).toBeFocused();
  });

  test('mobile Select keeps a multiline slot in the form and updates the dialog from the text label', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const slotLabel = 'Delivery city for the address where you would like to receive your order';
    const component = await mount(selectStoryId, { slotLabel });
    const trigger = component.getByRole('combobox', { name: slotLabel, exact: true });
    const label = component.locator('#gallery-city-label');
    const dialog = page.getByRole('dialog');
    const listbox = dialog.getByRole('listbox');

    const fieldBounds = () => component.getByRole('combobox', { includeHidden: true }).evaluateAll((fields) =>
      fields.map((field) => {
        const { x, y, width, height } = field.getBoundingClientRect();

        return { x, y, width, height };
      }),
    );

    await expect(trigger).toBeVisible();
    const before = await fieldBounds();
    await label.click();
    await expect(listbox).toBeFocused();
    await expect(label).toBeVisible();
    await expect(page.locator('[id="gallery-city-label"]')).toHaveCount(1);
    expect(await fieldBounds()).toStrictEqual(before);
    await expect(dialog).toHaveAccessibleName('City');
    await expect(listbox).toHaveAccessibleName('City');

    await component.update({ label: 'Shipping city', slotLabel });
    await expect(dialog.getByRole('heading')).toHaveText('Shipping city');
    await expect(dialog).toHaveAccessibleName('Shipping city');
    await expect(listbox).toHaveAccessibleName('Shipping city');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    expect(await fieldBounds()).toStrictEqual(before);
  });

  test('mobile Select with only a label slot uses the default dialog title', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const component = await mount(selectStoryId);
    const trigger = component.getByRole('combobox', { name: 'Destination', exact: true });
    const dialog = page.getByRole('dialog', { name: 'Select an option', exact: true });

    await trigger.press('Enter');
    await expect(dialog.getByRole('heading')).toHaveText('Select an option');
    await expect(dialog.getByRole('listbox')).toHaveAccessibleName('Select an option');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });

  for (const width of [560, 561]) {
    test(`Select without a label shares fallback names at ${width}px`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 844 });
      const component = await mount(selectStoryId);

      for (const placeholder of ['Choose a city', '']) {
        await component.update({ label: ' ', slotLabel: '', placeholder });
        const fallback = placeholder !== '' ? placeholder : 'Select an option';
        const fallbackTrigger = component.getByRole('combobox', { name: fallback, exact: true });
        await fallbackTrigger.press('Enter');
        await expect(page.getByRole('listbox', { name: fallback, exact: true })).toBeVisible();

        await expect(page.getByRole('dialog', { name: fallback, exact: true })).toBeVisible({ visible: width === 560 });

        await page.keyboard.press('Escape');
        await expect(fallbackTrigger).toBeFocused();
      }
    });
  }
});
