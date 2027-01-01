import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator } from '@playwright/test';

const story = 'collections/components/DrGridList/DrGridListGallery';

async function expectActive(owner: Locator, target: Locator) {
  await expect(target).toHaveAttribute('id', /.+/);
  await expect(owner).toHaveAttribute('aria-activedescendant', await target.getAttribute('id') ?? '');
}

test.describe('DrGridList touch', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 800 } });

  test('tapping an action leaves the mobile picker open until a row is chosen', async ({ mount, page }) => {
    const root = await mount(story);
    await root.getByRole('button', { name: 'Choose a room' }).tap();
    const grid = page.getByRole('grid', { name: 'Available rooms' });
    await grid.getByRole('button', { name: 'Details for Atrium' }).tap();
    await page.getByRole('button', { name: 'Done' }).tap();
    await expect(grid.getByRole('gridcell', { selected: true })).toHaveCount(0);
    await grid.getByText('Loft', { exact: true }).tap();
    await expect(grid).toHaveCount(0);
    await expect(root.getByRole('button', { name: 'Loft', exact: true })).toBeVisible();
  });
});

test.describe('DrGridList Gallery', () => {
  test('passive headers, selection, independent actions and a single Tab stop', async ({ mount, page }) => {
    const root = await mount(story);
    const grid = root.getByRole('grid', { name: 'Studio directory' });
    const cells = grid.getByRole('gridcell');
    const booked = cells.nth(1);
    const loft = cells.nth(2);
    const action = loft.getByRole('button', { name: 'Details for Loft' });
    await expect(grid.getByRole('rowgroup')).toHaveCount(2);
    await expect(grid.getByRole('rowheader')).toHaveCount(2);
    await expect(grid.getByRole('checkbox')).toHaveCount(0);
    await expect(booked).toHaveAttribute('aria-disabled', 'true');
    await expect(booked.getByRole('button', { name: /Details/ })).toBeDisabled();
    await expect(booked.getByRole('link')).toHaveCount(0);
    await grid.focus();
    await page.keyboard.press('ArrowDown');
    await expectActive(grid, cells.nth(2));
    await expect(cells.first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(action).toBeFocused();
    await page.keyboard.press('ArrowRight');
    const pin = loft.getByRole('button', { name: 'Pin' });
    await expect(pin).toBeFocused();
    await page.keyboard.press('Space');
    await expect(pin).toHaveAttribute('aria-pressed', 'true');
    await expect(cells.first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    await expect(loft.getByRole('link')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Shift+Tab');
    await expect(action).toBeFocused();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Loft' });
    await expect(dialog.getByRole('heading')).toBeFocused();
    const done = dialog.getByRole('button', { name: 'Done' });
    await expect.poll(() => done.evaluate((button) => button.tabIndex)).toBe(0);
    await page.keyboard.press('Escape');
    await expect(action).toBeFocused();
    await page.keyboard.press('F2');
    await expect(grid).toBeFocused();
    await expectActive(grid, cells.nth(2));
    await page.keyboard.press('Space');
    await expect(cells.nth(2)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Tab');
    await expect(root.getByRole('textbox', { name: 'Filter crew' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(grid).toBeFocused();
  });

  test('mixed groups, locks, filtering and an atomic limit follow the accepted model', async ({ mount, page }) => {
    const root = await mount(story);
    const grid = root.getByRole('grid', { name: 'Workshop crew' });
    const production = grid.getByRole('checkbox', { name: /Production/ });
    const sound = grid.getByRole('checkbox', { name: /Sound/ });
    const filter = root.getByRole('textbox', { name: 'Filter crew' });
    const chosen = grid.getByRole('gridcell', { selected: true });
    await expect(grid).toHaveAttribute('aria-multiselectable', 'true');
    await expect(grid.getByRole('checkbox')).toHaveCount(2);
    await expect(production).toHaveAttribute('aria-checked', 'mixed');
    await expect(sound).toBeDisabled();
    await grid.focus();
    await page.keyboard.press('Home');
    await expectActive(grid, production);
    await page.keyboard.press('Space');
    await expect(production).toBeChecked();
    await expect(chosen).toHaveCount(3);
    await page.keyboard.press('Enter');
    await expect(chosen).toHaveCount(1);
    await expect(chosen).toBeDisabled();
    await expect(production).toHaveAttribute('aria-checked', 'false');
    await sound.click();
    await expect(chosen).toHaveCount(4);
    await expect(sound).toBeChecked();
    await expect(production).toBeDisabled();
    await filter.fill('Alex');
    await sound.click();
    await expect(chosen).toHaveCount(0);
    await filter.clear();
    await expect(sound).toHaveAttribute('aria-checked', 'mixed');
    await expect(chosen).toHaveCount(3);
  });

  for (const width of [390, 1080]) {
    test(`dialog and child popup return to their action at ${width}px`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 800 });
      const root = await mount(story);
      const trigger = root.getByRole('button', { name: 'Choose a room' });
      await trigger.press('Enter');
      const grid = page.getByRole('grid', { name: 'Available rooms' });
      await expect(grid).toBeFocused();
      const first = grid.getByRole('gridcell').first();
      const details = first.getByRole('button', { name: /Details/ });
      const equipment = first.getByRole('button', { name: /Equipment/ });
      await page.keyboard.press('F2');
      await expect(details).toBeFocused();
      await expect(grid).not.toHaveAttribute('aria-activedescendant');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog', { name: 'Atrium' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(details).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(equipment).toBeFocused();
      await page.keyboard.press('Space');
      const done = page.getByRole('button', { name: 'Got it' });
      await expect(done).toBeFocused();
      await expect(done).toHaveJSProperty('tabIndex', 0);
      await page.keyboard.press('Escape');
      await expect(equipment).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(details).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(grid).toBeFocused();
      await expectActive(grid, first);
      await expect(first).toHaveAttribute('aria-selected', 'false');
      await page.keyboard.press('Enter');
      await expect(grid).toHaveCount(0);
      await expect(root.getByRole('button', { name: 'Atrium', exact: true })).toBeFocused();
    });
  }

  test('a booked room disables its controls and an available room restores focus after a click', async ({ mount, page }) => {
    const root = await mount(story);
    const trigger = root.getByRole('button', { name: 'Choose a room' });
    await trigger.click();
    const grid = page.getByRole('grid', { name: 'Available rooms' });
    await expect(grid.getByRole('button', { name: /Details for Courtyard/ })).toBeDisabled();
    await expect(grid.getByRole('button', { name: /Equipment in Courtyard/ })).toBeDisabled();
    const action = grid.getByRole('button', { name: /Details for Loft/ });
    await action.click();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(action).toBeFocused();
    await expect(grid.getByRole('gridcell', { selected: true })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(grid).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });

  for (const command of ['Mark as booked', 'Hide room']) {
    test(`${command} restores the picker even if the row disappears`, async ({ mount, page }) => {
      const root = await mount(story);
      const grid = page.getByRole('grid', { name: 'Available rooms' });
      await root.getByRole('button', { name: 'Choose a room' }).press('Enter');
      const equipment = grid.getByRole('button', { name: 'Equipment in Atrium' });
      await equipment.press('Enter');
      const panel = page.getByRole('dialog', { name: 'Equipment in Atrium' });
      await panel.getByRole('button', { name: command }).press('Enter');
      await expect(panel).toHaveCount(0);
      await expect(grid).toBeFocused();
      await expectActive(grid, grid.getByRole('gridcell').filter({ hasText: 'Loft' }));
      await expect(grid.getByRole('gridcell', { selected: true })).toHaveCount(0);

      const disabled = grid.getByRole('button', { name: 'Equipment in Atrium', disabled: true });
      const remaining = command === 'Hide room' ? 0 : 1;
      await expect(equipment).toHaveCount(remaining);
      await expect(disabled).toHaveCount(remaining);
    });
  }

  test('editable trigger lends focus to actions and regains its caret and active ID', async ({ mount, page }) => {
    const root = await mount(story);
    const input = root.getByRole('combobox', { name: 'Studio name' });
    await input.fill('Lo');
    const grid = page.getByRole('grid', { name: 'Studio matches' });
    await expect(input).toHaveAttribute('aria-haspopup', 'grid');
    await expectActive(input, grid.getByRole('gridcell'));
    await expect(grid).not.toHaveAttribute('aria-activedescendant');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await expect(input).toBeFocused();
    await expect(input).toHaveJSProperty('selectionStart', 2);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('F2');
    const details = grid.getByRole('button');
    await expect(details).toBeFocused();
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Loft' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(details).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(input).toBeFocused();
    await expectActive(input, grid.getByRole('gridcell'));
    expect(await input.evaluate((element: HTMLInputElement) => element.selectionStart)).toBe(1);
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('Loft');
    await expect(grid).toHaveCount(0);
  });
});
