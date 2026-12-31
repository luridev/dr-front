import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator, Page } from '@playwright/test';

const story = 'overlays/components/DrDropdown/DrDropdownLayers/DrDropdownLayers';

async function expectBackground(page: Page, locked: boolean) {
  const background = page.locator('#gallery');
  const html = page.locator('html');

  if (locked) {
    await expect(background).toHaveAttribute('inert');
    await expect(html).toHaveCSS('overflow', 'hidden');
  } else {
    await expect(background).not.toHaveAttribute('inert');
    await expect(html).not.toHaveCSS('overflow', 'hidden');
  }
}

async function expectDraft(draft: Locator, inert: boolean) {
  await expect(draft).toHaveValue('unsaved');
  await expect.poll(() => draft.evaluate((element) => element.closest('[inert]') != null)).toBe(inert);
}

test.describe('DrDropdown layers', () => {
  for (const { width, previewAction } of [
    { width: 390 },
    { width: 1280 },
    { width: 390, previewAction: 'disabled' },
    { width: 390, previewAction: 'removed' },
  ]) {
    test(`Escape closes one layer at a time with ${previewAction ?? 'available'} Preview at ${width}px`, async ({
      page, mount,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      const props = { parentModal: true, nested: true, fallback: previewAction != null };
      const root = await mount(story, props);
      const settings = root.getByRole('button', { name: 'Settings' });
      const draft = page.getByRole('textbox', { name: 'Draft' });
      const theme = page.getByRole('button', { name: 'Theme' });
      const review = page.getByRole('button', { name: 'Preview', disabled: false });
      const apply = page.getByRole('button', { name: 'Apply' });
      const preview = page.getByRole('dialog', { name: 'Preview' });
      const modal = width === 390;
      await settings.press('Enter');
      await draft.fill('unsaved');
      await theme.press('Enter');
      await expect(apply).toBeFocused();
      await review.press('Enter');
      await expect(preview.getByRole('heading')).toBeFocused();

      if (previewAction != null) {
        await root.update({ ...props, previewAction });
      }

      await expect(preview.getByRole('heading')).toBeFocused();
      await expectBackground(page, true);

      await page.keyboard.press('Escape');
      await expect(preview).toHaveCount(0);
      await expect(props.fallback ? apply : review).toBeFocused();
      await expect(review).toHaveCount(props.fallback ? 0 : 1);
      await expectDraft(draft, false);
      await expectBackground(page, modal);
      await page.keyboard.press('Escape');
      await expect(apply).toHaveCount(0);
      await expect(theme).toBeFocused();
      await expectDraft(draft, false);
      await expectBackground(page, modal);
      await page.keyboard.press('Escape');
      await expect(settings).toBeFocused();
      await expect(draft).toHaveCount(0);
      await expectBackground(page, false);
      await expect(root.getByTestId('closes')).toHaveText('1');
    });
  }

  for (const parentModal of [false, true]) {
    const parent = parentModal ? 'modal' : 'floating';

    for (const width of [390, 1000]) {
      const childModal = width === 390;
      const child = childModal ? 'modal' : 'floating';

      test(`${parent} parent with ${child} DrSelect and DrDropdown`, async ({ page, mount }) => {
        await page.setViewportSize({ width, height: 800 });
        const root = await mount(story, { parentModal });
        const trigger = root.getByRole('button', { name: 'Settings' });
        const settings = page.getByRole('dialog', { name: 'Settings' });
        const draft = page.locator('input[aria-label="Draft"]');
        const city = settings.getByRole('combobox', { name: 'City' });
        const theme = settings.getByRole('button', { name: 'Theme' });
        await trigger.press('Enter');
        await expect(draft).toBeFocused();
        await draft.fill('unsaved');
        await expectBackground(page, parentModal);

        await city.press('Enter');
        const list = page.getByRole('listbox', { name: 'City' });
        await expect(list).toBeVisible();
        await expect(page.getByRole('dialog', { name: 'City' })).toHaveCount(childModal ? 1 : 0);
        await expect(childModal ? list : city).toBeFocused();
        await expectDraft(draft, childModal);
        await expectBackground(page, parentModal || childModal);
        await page.keyboard.press('Escape');
        await expect(city).toBeFocused();
        await expect(list).toHaveCount(0);
        await expectDraft(draft, false);
        await expectBackground(page, parentModal);

        await city.press('Enter');
        await list.getByRole('option', { name: 'Paris' }).click();
        await expect(city).toBeFocused();
        await expect(city).toHaveText('Paris');
        await theme.press('Enter');
        const apply = page.getByRole('button', { name: 'Apply' });
        await expect(apply).toBeFocused();
        await expectDraft(draft, childModal);
        await expectBackground(page, parentModal || childModal);
        await page.keyboard.press('Escape');
        await expect(theme).toBeFocused();
        await expect(apply).toHaveCount(0);
        await expectDraft(draft, false);
        await expect(city).toHaveText('Paris');
        await expect(root.getByTestId('closes')).toHaveText('0');
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
        await expect(root.getByTestId('closes')).toHaveText('1');
        await expectBackground(page, false);
      });
    }

    test(`${parent} parent with DrDialog keeps its field until the last Escape`, async ({ page, mount }) => {
      await page.setViewportSize({ width: 900, height: 760 });
      const root = await mount(story, { parentModal });
      const trigger = root.getByRole('button', { name: 'Settings' });
      await trigger.press('Enter');
      const draft = page.locator('input[aria-label="Draft"]');
      await draft.fill('unsaved');
      const review = page.getByRole('button', { name: 'Review' });
      await review.press('Enter');
      const dialog = page.getByRole('dialog', { name: 'Review' });
      await expect(dialog.getByRole('heading')).toBeFocused();
      await expectDraft(draft, true);
      await dialog.getByRole('textbox').press('Tab');
      await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(review).toBeFocused();
      await expectDraft(draft, false);
      await expectBackground(page, parentModal);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expectBackground(page, false);
    });

    test(`forcing a close or unmount of the ${parent} parent releases its child modal`, async ({ page, mount }) => {
      await page.setViewportSize({ width: 390, height: 800 });
      const root = await mount(story, { parentModal });
      const trigger = root.getByRole('button', { name: 'Settings' });
      await trigger.press('Enter');
      await page.getByRole('button', { name: 'Theme' }).press('Enter');
      await expect(page.getByRole('button', { name: 'Apply' })).toBeFocused();
      await root.update({ parentModal, forceClose: true });
      await expect(page.getByRole('dialog', { includeHidden: true })).toHaveCount(0);
      await expectBackground(page, false);
      await expect(trigger).toBeFocused();
      await root.update({ parentModal });
      await page.getByRole('combobox', { name: 'City' }).press('Enter');
      await expect(page.getByRole('listbox')).toBeFocused();
      await root.unmount();
      await expect(page.getByRole('dialog', { includeHidden: true })).toHaveCount(0);
      await expectBackground(page, false);
    });
  }

  test('an independent dialog dismisses the floating panel even when focus is inside it', async ({ mount, page }) => {
    const root = await mount(story);
    const trigger = root.getByRole('button', { name: 'Settings' });
    await trigger.press('Enter');
    await expect(page.getByRole('textbox', { name: 'Draft' })).toBeFocused();
    await root.update({ outside: true });
    await expect(page.getByRole('dialog', { name: 'Independent' }).getByRole('heading')).toBeFocused();
    await expect(root.getByTestId('closes')).toHaveText('1');
    await expect(page.locator('input[aria-label="Draft"]')).toHaveCount(0);
    await root.update();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expectBackground(page, false);
  });
});
