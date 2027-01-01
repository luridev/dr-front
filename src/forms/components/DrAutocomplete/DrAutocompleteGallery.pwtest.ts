import { expect, test } from '~/tests/playwright/fixtures';

const gallery = 'forms/components/DrAutocomplete/DrAutocompleteGallery';
const contract = 'forms/components/DrAutocomplete/DrAutocompleteContract/DrAutocompleteContract';

test.describe('DrAutocomplete Gallery', () => {
  test('matches substrings, keeps a custom address and supports a changing airport directory', async ({ mount, page }) => {
    const root = await mount(gallery);
    const city = root.getByRole('combobox', { name: 'Destination' });
    await city.fill('oN');
    await expect(page.getByRole('option')).toHaveText(['Lisbon', 'London']);
    await city.press('Escape');
    await root.getByRole('button', { name: 'Use a custom address' }).click();
    await expect(city).toHaveValue('Studio 12, South Bank');
    await expect(page.getByRole('listbox')).toHaveCount(0);

    const airport = root.getByRole('combobox', { name: 'Arrival airport' });
    await airport.fill('London');
    await expect(page.getByRole('option')).toHaveCount(3);
    await expect(page.getByRole('option', { name: /Gatwick/u })).toHaveAttribute('aria-disabled', 'true');
    await airport.press('Escape');
    await root.getByRole('button', { name: 'Hide closed airports' }).click();
    await expect(airport).toBeFocused();
    await expect(page.getByRole('option')).toHaveCount(2);
    await airport.fill('Haneda');
    await page.getByRole('option', { name: /HND/u }).click();
    await expect(airport).toHaveValue('HND');
    await expect(airport).toBeFocused();
    await expect(page.getByRole('listbox')).toHaveCount(0);
  });

  test('scrolls to the last suggestion and resets the viewport on a new query', async ({ mount, page }) => {
    const root = await mount(gallery);
    const zone = root.getByRole('combobox', { name: 'Time zone' });
    const list = page.getByRole('listbox', { name: 'Time zone' });
    await zone.focus();
    await zone.press('ArrowUp');
    await expect(list.getByRole('option').last()).toBeInViewport({ ratio: 1 });
    await expect(zone).toBeFocused();
    await zone.fill('Europe/');
    await expect(zone).not.toHaveAttribute('aria-activedescendant');
    await expect(list.getByRole('option').first()).toBeInViewport({ ratio: 1 });
    await zone.press('ArrowDown');
    await zone.press('Enter');
    await expect(zone).toHaveValue(/^Europe\/.+/u);
    await expect(list).toHaveCount(0);
  });

  test.describe('touch', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

    test('keeps the original editor, aligns to both adornments and clears a choice once', async ({ mount, page }) => {
      const root = await mount(contract);
      const input = root.getByRole('combobox', { name: 'Arrival city' });
      const field = root.locator('.CustomField');
      const list = page.getByRole('listbox');
      await input.tap();
      await input.fill('Lo');
      await expect(list).toBeVisible();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(input).toBeFocused();
      const bounds = await field.boundingBox();
      const panel = await list.boundingBox();
      expect(Math.abs((panel?.x ?? -10) - (bounds?.x ?? 0))).toBeLessThan(4);
      expect(Math.abs((panel?.width ?? -10) - (bounds?.width ?? 0))).toBeLessThan(6);

      await list.getByRole('option').last().tap();
      await expect(input).toHaveValue('London');
      await expect(input).toBeFocused();
      await expect(list).toHaveCount(0);
      await root.getByRole('button', { name: 'Reset city' }).tap();
      await expect(input).toBeFocused();
      await expect(input).toHaveValue('');
      await expect(list.getByRole('option')).toHaveCount(4);
      await expect(root.getByTestId('changes')).toHaveText('["Lo","London",""]');
    });
  });

  for (const [opener, name] of [['Edit trip', 'Hotel'], ['Travel options', 'Station']] as const) {
    test(`accepts a suggestion or dismisses only the list inside ${opener}`, async ({ mount, page }) => {
      const root = await mount(contract);
      const button = root.getByRole('button', { name: opener });
      await button.press('Enter');
      const dialog = page.getByRole('dialog', { name: opener });
      const input = dialog.getByRole('combobox', { name });
      await input.fill('Os');
      await expect(page.getByRole('listbox', { name })).toBeVisible();
      await input.press('Escape');
      await expect(input).toBeFocused();
      await expect(input).toHaveValue('Os');
      await expect(page.getByRole('listbox')).toHaveCount(0);
      await input.press('ArrowDown');
      await input.press('Enter');
      await expect(input).toHaveValue('Oslo');
      await expect(input).toBeFocused();
      await expect(page.getByRole('listbox')).toHaveCount(0);
      await input.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(button).toBeFocused();
    });
  }
});
