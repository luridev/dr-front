import { expect, test } from '~/tests/playwright/fixtures';

const story = 'forms/components/DrCheckbox/DrCheckboxGallery';

test.describe('DrCheckboxGallery', () => {
  test('checkbox label, keyboard and external updates keep the model and accessible feedback in sync', async ({ mount }) => {
    const component = await mount(story);
    const checkbox = component.getByRole('checkbox', { name: 'Accept terms', exact: true });
    const label = component.locator('label').filter({ hasText: 'Accept terms' });
    const output = component.locator('.GalleryExample__output');
    await expect(checkbox).toHaveAttribute('id', /.+/);
    const id = await checkbox.getAttribute('id');
    await expect(label).toHaveAttribute('for', id ?? '');
    await expect(checkbox).not.toBeChecked();
    await expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    await expect(checkbox).toHaveAccessibleDescription('Required');

    await label.click();
    await expect(checkbox).toBeChecked();
    await expect(output).toHaveText('Notifications: on · Terms: accepted');
    await expect(checkbox).not.toHaveAttribute('aria-invalid', 'true');
    await expect(checkbox).toHaveAccessibleDescription('Accepted');

    await checkbox.press('Space');
    await expect(checkbox).not.toBeChecked();
    await expect(output).toHaveText('Notifications: on · Terms: pending');
    await expect(checkbox).toHaveAccessibleDescription('Required');

    await component.update({ externalConsent: true });
    await expect(checkbox).toBeChecked();
    await expect(output).toHaveText('Notifications: on · Terms: accepted');
    await component.update({ externalConsent: true, disabled: true });
    await expect(checkbox).toBeDisabled();
    // eslint-disable-next-line playwright/no-force-option -- A disabled label must leave the model unchanged.
    await label.click({ force: true });
    await expect(checkbox).toBeChecked();
    await expect(output).toHaveText('Notifications: on · Terms: accepted');

    await component.update({ externalConsent: false, disabled: true });
    await expect(checkbox).not.toBeChecked();
    await expect(output).toHaveText('Notifications: on · Terms: pending');
    await component.update({ externalConsent: false });
    await expect(checkbox).toBeEnabled();
    await checkbox.press('Space');
    await expect(checkbox).toBeChecked();
    await expect(output).toHaveText('Notifications: on · Terms: accepted');
  });

  test('a persistent mixed state follows the native boolean toggle in both directions', async ({ mount }) => {
    const component = await mount(story, { indeterminate: true });
    const checkbox = component.getByRole('checkbox', { name: 'Accept terms' });
    const output = component.locator('.GalleryExample__output');

    await expect(checkbox).toBeChecked({ indeterminate: true });
    await expect(checkbox).toHaveJSProperty('checked', false);
    await expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    await expect(checkbox).toHaveAccessibleDescription('Required');
    await checkbox.click();
    await expect(checkbox).toHaveJSProperty('checked', true);
    await expect(checkbox).toBeChecked({ indeterminate: true });
    await expect(checkbox).toHaveAccessibleDescription('Accepted');
    await expect(output).toHaveAttribute('data-updates', '1');

    await checkbox.press('Space');
    await expect(checkbox).toHaveJSProperty('checked', false);
    await expect(checkbox).toBeChecked({ indeterminate: true });
    await expect(output).toHaveAttribute('data-updates', '2');

    await component.update({ externalConsent: true, indeterminate: true, disabled: true });
    await expect(checkbox).toBeDisabled();
    await expect(checkbox).toHaveJSProperty('checked', true);
    await expect(checkbox).toBeChecked({ indeterminate: true });
    // eslint-disable-next-line playwright/no-force-option -- Test the disabled input through its label.
    await component.locator('label').filter({ hasText: 'Accept terms' }).click({ force: true });
    await component.update({ externalConsent: true });
    await expect(checkbox).toBeChecked();
    await expect(checkbox).toHaveJSProperty('indeterminate', false);
    await expect(output).toHaveAttribute('data-updates', '2');
  });

  test('rejected changes restore both native properties without a new prop value', async ({ mount }) => {
    const component = await mount(story, { rejectConsent: true, indeterminate: true });
    const checkbox = component.getByRole('checkbox', { name: 'Accept terms' });
    const output = component.locator('.GalleryExample__output');

    await component.locator('label').filter({ hasText: 'Accept terms' }).click();
    await expect(output).toHaveAttribute('data-updates', '1');
    await expect(checkbox).toHaveJSProperty('checked', false);
    await expect(checkbox).toBeChecked({ indeterminate: true });

    await component.update({ rejectConsent: true, indeterminate: true, externalConsent: true });
    await checkbox.press('Space');
    await expect(output).toHaveAttribute('data-updates', '2');
    await expect(checkbox).toHaveJSProperty('checked', true);
    await expect(checkbox).toBeChecked({ indeterminate: true });

    await component.update({ rejectConsent: true, externalConsent: true });
    await checkbox.click();
    await expect(output).toHaveAttribute('data-updates', '3');
    await expect(checkbox).toBeChecked();
    await expect(checkbox).toHaveJSProperty('indeterminate', false);
  });

  test('select all derives the mixed state from the selected folders', async ({ mount }) => {
    const component = await mount(story);
    const all = component.getByRole('checkbox', { name: 'Select all' });
    const count = component.getByRole('status', { name: 'Selected folders' });

    await expect(all).toBeChecked({ indeterminate: true });
    await all.press('Space');
    await expect(count).toHaveText('3 of 3');
    await expect(all).toBeChecked();
    await expect(all).toHaveJSProperty('indeterminate', false);

    await all.click();
    await expect(count).toHaveText('0 of 3');
    await expect(all).not.toBeChecked();
    await component.getByRole('checkbox', { name: 'Photos' }).click();
    await expect(all).toBeChecked({ indeterminate: true });
    await expect(all).toHaveJSProperty('checked', false);
  });

  test('the button owns interaction and focus over a decorative indicator', async ({ mount }) => {
    const component = await mount(story);
    const button = component.getByRole('button', { name: 'Compact view' });
    const marker = button.locator('.DrCheckboxBase');

    await expect(marker).toHaveAttribute('aria-hidden', 'true');
    await expect(marker).toHaveCSS('pointer-events', 'none');
    await expect(button.getByRole('checkbox')).toHaveCount(0);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await button.press('Space');
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  });
});
