import { expect, test } from '~/tests/playwright/fixtures';

const story = 'collections/components/DrMenu/DrMenuGallery';

test.describe('DrMenuGallery', () => {
  for (const shift of [false, true]) {
    test(`holding ${shift ? 'Shift+' : ''}Enter on Duplicate cannot reactivate the trigger`, async ({ mount, page }) => {
      const root = await mount(story);
      const trigger = root.getByRole('button', { name: 'Note actions' });
      const menu = page.getByRole('menu', { name: 'Note actions' });
      const pin = menu.getByRole('menuitem', { name: 'Pin note' });
      await trigger.press('Enter');
      await expect(pin).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(menu.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();

      if (shift) {
        await page.keyboard.down('Shift');
      }

      await page.keyboard.down('Enter');
      await expect(trigger).toBeFocused();
      await page.keyboard.down('Enter');
      await page.keyboard.up('Enter');

      if (shift) {
        await page.keyboard.up('Shift');
      }

      await expect(menu).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(root.getByText('Copies 1', { exact: false })).toBeVisible();
      await page.keyboard.press('Enter');
      await expect(pin).toBeFocused();
    });
  }

  test('changes note commands and returns from deletion to the appropriate action', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const root = await mount(story);
    const trigger = root.getByRole('button', { name: 'Note actions' });
    const menu = page.getByRole('menu', { name: 'Note actions' });
    const save = menu.getByRole('menuitem', { name: 'Save changes' });
    await trigger.press('Enter');
    await expect(menu.getByRole('menuitem', { name: 'Pin note' })).toBeFocused();
    await expect(save).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Space');
    await expect(trigger).toBeFocused();
    await expect(root.getByText('Unsaved changes', { exact: false })).toBeVisible();
    await trigger.click();
    await expect(save).toBeEnabled();
    await save.click();
    await expect(trigger).toBeFocused();
    await expect(root.getByText('Unsaved changes', { exact: false })).toHaveCount(0);

    const dialog = page.getByRole('dialog', { name: 'Delete note?' });
    const remove = menu.getByRole('menuitem', { name: 'Delete note…' });
    await trigger.press('ArrowUp');
    await expect(remove).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('heading')).toBeFocused();
    await expect(dialog).toHaveAccessibleDescription(/Field recording checklist/u);
    await expect(menu).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await trigger.click();
    await remove.click();
    await expect(dialog.getByRole('heading')).toBeFocused();
    await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(root.getByRole('button', { name: 'Restore note' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(trigger).toBeFocused();
  });

  test('updates the standalone menu in place, keeping a single entry after the separator', async ({ mount, page }) => {
    const root = await mount(story);
    const menu = root.getByRole('menu', { name: 'Notebook views' });
    await menu.getByRole('menuitem', { name: 'More views' }).click();
    await expect(menu.getByRole('menuitem', { name: 'Fewer views' })).toBeFocused();
    await expect(menu.getByRole('separator')).toHaveCount(1);
    await page.keyboard.press('ArrowUp');
    await expect(menu.getByRole('menuitem', { name: 'Archive' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(root.getByText('Archive', { exact: true })).toHaveCount(2);
  });
});
