import { expect, test } from '~/tests/playwright/fixtures';

const story = 'collections/components/DrGridList/DrGridListLifecycle/DrGridListLifecycle';
const items = [0, 1, 2, 3];

test.describe('DrGridList lifecycle', () => {
  test('native controls stay independent, including disabled buttons and Tab boundaries', async ({ mount, page }) => {
    const props = { items, actions: [1, 2], extraClass: 'custom' };
    const root = await mount(story, props);
    const grid = root.getByRole('grid', { name: 'Numbers' });
    const details = grid.getByRole('button', { name: 'Details 1' });
    const link = grid.getByRole('link');
    await expect(grid).toHaveAccessibleDescription('Pick a number');
    await expect(grid).toHaveClass(/custom/);
    await expect(grid).not.toHaveAttribute('data-ignored');
    await root.getByRole('button', { name: 'Focus' }).click();
    await page.keyboard.press('F2');
    await expect(grid).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('F2');
    await expect(details).toBeFocused();
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Shift+Tab');
    await expect(details).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(grid).toBeFocused();
    await root.update({ ...props, extraClass: undefined, blocked: true });
    await expect(grid).not.toHaveClass(/custom/);
    await page.keyboard.press('F2');
    await expect(link).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(grid).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('F2');
    await expect(grid).toBeFocused();
    await expect(root.getByRole('status', { name: 'Details' })).toHaveText('[1,1]');
    await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[]');
  });

  for (const refresh of ['copy', 'replace']) {
    test(`keeps an active row dropdown open when refreshing keyed rows (${refresh})`, async ({ mount, page }) => {
      const root = await mount(story, { items, refresh });
      const grid = root.getByRole('grid');
      const selected = grid.getByRole('gridcell', { selected: true });
      const commands = grid.getByRole('button', { name: 'Commands 1' });
      const panel = page.getByRole('dialog', { name: 'Row commands' });
      const update = panel.getByRole('button', { name: 'Refresh' });
      await grid.focus();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('F2');
      await expect(commands).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(update).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(update).toBeFocused();
      await expect(commands).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      await expect(commands).toBeFocused();
      await expect(selected).toContainText('Row 0');
      await page.keyboard.press('Escape');
      await expect(grid).toBeFocused();
      const second = grid.getByRole('gridcell').nth(1);
      await expect(grid).toHaveAttribute('aria-activedescendant', await second.getAttribute('id') ?? '');
      await page.keyboard.press('Tab');
      await expect(root.getByRole('button', { name: 'Focus' })).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(grid).toBeFocused();
      await expect(grid).toHaveAttribute('aria-activedescendant', await selected.getAttribute('id') ?? '');
      await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[]');
    });
  }

  test('keeps keyed focus and recovers when the action disappears, is disabled or its row is lost', async ({
    mount, page,
  }) => {
    const props = { items, actions: [2], value: 1 };
    const root = await mount(story, props);
    const grid = root.getByRole('grid');
    const control = grid.getByRole('button');
    const cell = grid.getByRole('gridcell').filter({ has: page.getByRole('button') });
    const id = await cell.getAttribute('id') ?? '';
    await control.click();
    await expect(control).toBeFocused();
    const reordered = { ...props, items: [2, 0, 1, 3] };
    await root.update(reordered);
    await expect(control).toBeFocused();
    await expect(cell).toHaveId(id);
    await root.update({ ...reordered, blocked: true });
    await expect(grid).toBeFocused();
    await expect(grid).toHaveAttribute('aria-activedescendant', id);
    await root.update(props);
    await page.keyboard.press('F2');
    await expect(control).toBeFocused();
    await root.update({ ...props, actions: [] });
    await expect(grid).toBeFocused();
    await expect(grid).toHaveAttribute('aria-activedescendant', id);
    await root.update(props);
    await page.keyboard.press('F2');
    await expect(control).toBeFocused();
    await root.update({ ...props, items: [0, 1] });
    await expect(grid).toBeFocused();
    const selected = grid.getByRole('gridcell', { selected: true });
    await expect(grid).toHaveAttribute('aria-activedescendant', await selected.getAttribute('id') ?? '');
    await root.update({ items: [] });
    await expect(grid).not.toHaveAttribute('aria-activedescendant');
    await expect(grid.getByRole('gridcell')).toHaveCount(1);
    await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[]');
  });

  test('skips blocked rows and keeps horizontal navigation inside the current cell', async ({ mount, page }) => {
    const props = { items, actions: [1, 2], selected: [4], limit: 1 };
    const root = await mount(story, props);
    const grid = root.getByRole('grid');
    await grid.focus();
    await expect(grid).not.toHaveAttribute('aria-activedescendant');
    await expect(grid.getByRole('gridcell', { disabled: true })).toHaveCount(items.length);
    await expect(grid.getByRole('button', { disabled: true })).toHaveCount(2);
    await expect(grid.getByRole('link')).toHaveCount(0);
    await page.keyboard.press('F2');
    await page.keyboard.press('ArrowRight');
    await expect(grid).toBeFocused();
    await root.update({ ...props, selected: [], disabled: [0] });
    await page.keyboard.press('ArrowRight');
    await expect(grid.getByRole('button').first()).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(grid.getByRole('link')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(grid).toBeFocused();
    await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[]');
  });

  test('wraps between selected rows at max and keeps the active cell visible', async ({ mount, page }) => {
    const rows = Array.from({ length: 419 }, (_, index) => index);
    const props = { items: rows, selected: [2, 208, 416], limit: 3 };
    const root = await mount(story, props);
    const grid = root.getByRole('grid');
    const requests = root.getByRole('status', { name: 'Proposals' });
    await grid.focus();

    for (const index of [2, 208, 416]) {
      const row = grid.getByRole('gridcell').nth(index);
      await expect(row).toHaveText(`Row ${index}`);
      await expect(grid).toHaveAttribute('aria-activedescendant', await row.getAttribute('id') ?? '');
      await expect(row).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('ArrowDown');
    }

    const first = grid.getByRole('gridcell').nth(2);
    await expect(grid).toHaveAttribute('aria-activedescendant', await first.getAttribute('id') ?? '');
    await expect(first).toBeInViewport({ ratio: 1 });
    await expect(requests).toHaveText('[]');
    await page.keyboard.press('Enter');
    await expect(requests).toHaveText('[[208,416]]');
    await root.update({ ...props, selected: [208, 416], disabled: [208] });
    await expect(grid.getByRole('gridcell', { selected: true, disabled: true })).toHaveText('Row 208');
    await expect(first).toHaveAttribute('aria-selected', 'false');
    await expect(requests).toHaveText('[[208,416]]');
  });

  test('keeps an active-only action mounted, scrolls on reorder and respects manual scroll', async ({
    mount, page,
  }) => {
    const rows = Array.from({ length: 64 }, (_, index) => index);
    const props = { items: rows, actions: [0, 2], activeOnly: true };
    const root = await mount(story, props);
    const grid = root.getByRole('grid');
    const action = grid.getByRole('button', { name: 'Details 0' });
    await grid.focus();
    await page.keyboard.press('F2');
    await expect(action).toBeFocused();
    await expect(grid).not.toHaveAttribute('aria-activedescendant');
    const reordered = { ...props, items: rows.toReversed() };
    await root.update(reordered);
    await expect(action).toBeFocused();
    await expect(action).toBeInViewport({ ratio: 1 });

    await grid.evaluate((element) => {
      element.scrollTop = 0;
    });

    await root.update({ ...reordered, extraClass: 'custom' });
    await expect(grid).toHaveJSProperty('scrollTop', 0);
    await expect(action).not.toBeInViewport();
    await root.update({ ...reordered, disabled: [0] });
    await expect(grid).toBeFocused();
    await expect(action).toHaveCount(0);
    await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[]');
  });

  test('a focused action preserves manual scroll after a grid update under nested zoom', async ({ mount, page }) => {
    const props = { items: Array.from({ length: 64 }, (_, index) => index), actions: [0] };
    const root = await mount(story, props);
    const grid = root.getByRole('grid');
    const action = grid.getByRole('button', { name: 'Details 0' });

    await page.addStyleTag({ content: 'html { zoom: 1.5; } [role="grid"] { zoom: 0.5; }' });
    await grid.focus();
    await page.keyboard.press('F2');
    await expect(action).toBeFocused();

    const top = await grid.evaluate((element) => {
      // The requested position falls between viewport pixels at the effective zoom.
      element.scrollTop = 803;

      return element.scrollTop;
    });

    await expect(action).not.toBeInViewport();
    await root.update({ ...props, extraClass: 'custom' });
    await expect(action).toBeFocused();
    await expect(grid).toHaveJSProperty('scrollTop', top);
  });

  test('editors and checkbox labels keep their native interaction and stay out of the tab order', async ({
    mount, page,
  }) => {
    const root = await mount(story, { items, fields: true });
    const grid = root.getByRole('grid');
    const input = grid.getByRole('textbox');
    const checkbox = grid.getByRole('checkbox');
    await expect(input).toHaveJSProperty('tabIndex', -1);
    await expect(checkbox).toHaveJSProperty('tabIndex', -1);
    await grid.focus();
    await page.keyboard.press('F2');
    await expect(input).toBeFocused();
    await page.keyboard.type('ab');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.type('c');
    await expect(input).toHaveValue('acb');
    await page.keyboard.press('ArrowRight');
    await expect(input).toHaveJSProperty('selectionStart', 3);
    await page.keyboard.press('Tab');
    const clear = grid.getByRole('button');
    await expect(clear).toHaveJSProperty('tabIndex', -1);
    await expect(clear).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(checkbox).toBeFocused();
    await page.keyboard.press('Space');
    await expect(checkbox).toBeChecked();
    await grid.getByText('Star').click();
    await expect(checkbox).not.toBeChecked();
    await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[]');
  });

  test('leaves navigation and actions of a nested grid to that grid', async ({ mount, page }) => {
    const root = await mount(story, { items, nested: true });
    const grid = root.getByRole('grid', { name: 'Numbers' });
    const child = grid.getByRole('grid', { name: 'Children' });
    await expect(child).toHaveJSProperty('tabIndex', -1);
    await grid.focus();
    await page.keyboard.press('F2');
    await expect(child).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await expect(child.getByRole('gridcell', { selected: true })).toContainText('Child 8');
    await page.keyboard.press('F2');
    await expect(child.getByRole('button', { name: 'Inspect 8' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(root.getByRole('status', { name: 'Details' })).toHaveText('[8]');
    await page.keyboard.press('Escape');
    await expect(child).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(grid).toBeFocused();
    await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[]');
  });

  test('rejected group requests, hidden keys, disabled items and mode changes follow the parent', async ({
    mount, page,
  }) => {
    const props = { items, grouped: true, selected: [1, 2, 9], disabled: [2], limit: 3 };
    const root = await mount(story, props);
    const grid = root.getByRole('grid');
    const groups = grid.getByRole('checkbox');
    const requests = root.getByRole('status', { name: 'Proposals' });
    await expect(groups).toHaveCount(2);
    await expect(groups.first()).toHaveAttribute('aria-checked', 'mixed');
    await expect(groups.first()).toBeDisabled();
    await expect(groups.last()).toHaveAttribute('aria-checked', 'false');
    await expect(groups.last()).toBeDisabled();
    await root.update({ ...props, limit: 4 });
    await groups.first().click();
    await expect(requests).toHaveText('[[1,2,9,3]]');
    await expect(groups.first()).toHaveAttribute('aria-checked', 'mixed');
    await root.update({ ...props, items: [1, 2], limit: 1 });
    await expect(groups.first()).toBeChecked();
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    await expect(requests).toHaveText('[[1,2,9,3],[2,9]]');
    await expect(groups.first()).toBeChecked();
    await root.update({ items, value: 0, grouped: true });
    await expect(groups).toHaveCount(0);
    await expect(grid.getByRole('rowheader')).toHaveCount(2);
    await expect(grid.getByRole('gridcell', { selected: true })).toHaveText('Row 0');
    await expect(requests).toHaveText('[[1,2,9,3],[2,9]]');
  });

  for (const popup of ['panel', 'trigger']) {
    test(`actions and groups keep the dropdown open with focus on the ${popup}`, async ({ mount, page }) => {
      const props = { items, selected: [1], popup, grouped: true, actions: [1] };
      const root = await mount(story, props);
      const trigger = root.getByRole(popup === 'panel' ? 'button' : 'combobox', { name: 'Pick' });
      const grid = page.getByRole('grid');
      const owner = popup === 'panel' ? grid : trigger;
      const requests = root.getByRole('status', { name: 'Proposals' });
      await trigger.press('Enter');
      await expect(owner).toBeFocused();
      const action = grid.getByRole('button');
      await page.keyboard.press('F2');
      await expect(action).toBeFocused();
      await expect(owner).not.toHaveAttribute('aria-activedescendant');
      await page.keyboard.press('Enter');
      await expect(root.getByRole('status', { name: 'Details' })).toHaveText('[1]');
      await expect(requests).toHaveText('[]');
      await grid.getByText('Row 3').click();
      await expect(owner).toBeFocused();
      await expect(requests).toHaveText('[[1,3]]');
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('F2');
      await expect(action).toBeFocused();
      await root.update({ ...props, items: [0, 3] });
      await expect(owner).toBeFocused();
      await expect(owner).toHaveAttribute('aria-activedescendant', /.+/);
      await page.keyboard.press('End');
      await page.keyboard.press('ArrowUp');
      const group = grid.getByRole('checkbox');
      await expect(owner).toHaveAttribute('aria-activedescendant', await group.getAttribute('id') ?? '');
      await page.keyboard.press('Space');
      await expect(requests).toHaveText('[[1,3],[1,3]]');
      await expect(owner).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(grid).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(trigger).not.toHaveAttribute('aria-activedescendant');
    });

    test(`disabling an open command by item or max returns focus to the ${popup}`, async ({ mount, page }) => {
      const props = { items, selected: [], popup, popupAction: 0, limit: 1 };
      const root = await mount(story, props);
      const trigger = root.getByRole(popup === 'panel' ? 'button' : 'combobox', { name: 'Pick' });
      const grid = page.getByRole('grid');
      const owner = popup === 'panel' ? grid : trigger;
      const commands = grid.getByRole('button', { name: 'Commands' });
      const apply = page.getByRole('button', { name: 'Apply' });
      await trigger.press('Enter');

      for (const blocked of [{ disabled: [0] }, { selected: [1] }]) {
        await root.update(props);
        await expect(owner).toBeFocused();
        await page.keyboard.press('Home');
        await page.keyboard.press('F2');
        await expect(commands).toBeFocused();
        await expect(commands).toHaveJSProperty('tabIndex', -1);
        await page.keyboard.press('Enter');
        await expect(apply).toBeFocused();
        await expect(apply).toHaveJSProperty('tabIndex', 0);
        await root.update({ ...props, ...blocked });
        await expect(apply).toHaveCount(0);
        await expect(commands).toBeDisabled();
        await expect(owner).toBeFocused();
        const next = grid.getByRole('gridcell').nth(1);
        await expect(owner).toHaveAttribute('aria-activedescendant', await next.getAttribute('id') ?? '');
      }

      await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[]');
    });

    test(`repeated single selection closes the dropdown (${popup})`, async ({ mount, page }) => {
      const root = await mount(story, { items, popup, value: 2 });
      const trigger = root.getByRole(popup === 'panel' ? 'button' : 'combobox', { name: 'Pick' });
      await trigger.press('Enter');
      await expect(page.getByRole('grid')).toBeVisible();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('grid')).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[2]');
    });
  }

  test('holding Enter after focus returns from the grid leaves its button collapsed', async ({ mount, page }) => {
    const root = await mount(story, { items, popup: 'panel', value: 0 });
    const trigger = root.getByRole('button', { name: 'Pick' });
    const grid = page.getByRole('grid');

    await trigger.press('Enter');
    await expect(grid).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.down('Enter');
    await expect(trigger).toBeFocused();
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[1]');
    await expect(grid).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  for (const popup of [undefined, 'panel', 'trigger']) {
    test(`unblocks the selected row offscreen and returns from its action (${popup ?? 'standalone'})`, async ({
      mount, page,
    }) => {
      const rows = Array.from({ length: 64 }, (_, index) => index);
      const props = { popup, items: rows, selected: [63], limit: 1, actions: [63] };
      const root = await mount(story, { ...props, items: rows.slice(0, -1) });
      const grid = page.getByRole('grid');
      const owner = popup === 'trigger' ? root.getByRole('combobox') : grid;

      if (popup == null) {
        await root.getByRole('button', { name: 'Focus' }).click();
      } else {
        await root.getByRole(popup === 'panel' ? 'button' : 'combobox', { name: 'Pick' }).press('Enter');
      }

      await expect(owner).toBeFocused();
      await expect(owner).not.toHaveAttribute('aria-activedescendant');
      await root.update(props);
      const selected = grid.getByRole('gridcell', { selected: true });
      await expect(owner).toHaveAttribute('aria-activedescendant', await selected.getAttribute('id') ?? '');
      await expect(selected).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('F2');
      await expect(grid.getByRole('button')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(owner).toBeFocused();
      await expect(selected).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Enter');
      await expect(root.getByRole('status', { name: 'Proposals' })).toHaveText('[[]]');
    });
  }
});
