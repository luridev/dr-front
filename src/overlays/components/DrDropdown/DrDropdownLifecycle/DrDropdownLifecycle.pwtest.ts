import { expect, test } from '~/tests/playwright/fixtures';

const story = 'overlays/components/DrDropdown/DrDropdownLifecycle/DrDropdownLifecycle';

test.describe('DrDropdown lifecycle', () => {
  for (const ready of [false, true]) {
    test(`conditional content can disappear and return in a floating panel (ready: ${ready})`, async ({ mount, page }) => {
      const warnings: Array<string> = [];

      page.on('console', (message) => {
        if (message.type() === 'error' || message.text().includes('[Vue warn]')) {
          warnings.push(message.text());
        }
      });

      const root = await mount(story, { ready });
      const trigger = root.getByRole('button', { name: 'Open panel' });
      const panel = page.getByRole('dialog', { name: 'Details' });
      const finish = panel.getByRole('button', { name: 'Finish' });
      await trigger.press('Enter');
      await expect(panel).toBeVisible();

      await expect(finish).toHaveCount(ready ? 1 : 0);
      await root.update({ ready: false });
      await expect(panel).toBeVisible();
      await expect(panel).toBeEmpty();
      await root.update({ ready: true });
      await finish.click();
      await expect(panel).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await trigger.press('Enter');
      await expect(finish).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      expect(warnings).toStrictEqual([]);
    });
  }

  test('an initially open dropdown waits for its mobile host', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 760 });
    const root = await mount(story, { initiallyOpen: true });
    const panel = page.getByRole('dialog', { name: 'Details' });
    await expect(panel).toHaveAttribute('aria-modal', 'true');
    await expect(panel.getByRole('textbox')).toBeFocused();
    await expect(root.getByTestId('requests')).toHaveText('0');
    await page.keyboard.press('Escape');
    await expect(root.getByRole('button', { name: 'Open panel' })).toBeFocused();
  });

  for (const width of [390, 1080]) {
    for (const local of [false, true]) {
      test(`returnFocus sees the new ref before nextTick (${local ? 'local' : 'controlled'}, ${width}px)`, async ({
        mount, page,
      }) => {
        await page.setViewportSize({ width, height: 760 });
        const root = await mount(story, { local, commands: true, restore: 'editor' });
        await root.getByRole('button', { name: 'Open panel' }).press('Enter');
        await page.getByRole('button', { name: 'Rename' }).press('Enter');
        await expect(root.getByTestId('returns')).toHaveText('[true]');
        await expect(root.getByTestId('restored')).toHaveText('true');
        await expect(root.getByRole('textbox', { name: 'Note name' })).toBeFocused();
      });

      test(`rename keeps consumer focus with ${local ? 'local' : 'controlled'} state at ${width}px`, async ({ page, mount }) => {
        await page.setViewportSize({ width, height: 760 });
        const root = await mount(story, { local, commands: true });
        const trigger = root.getByRole('button', { name: 'Open panel' });
        const panel = page.getByRole('dialog', { name: 'Details' });
        const editor = root.getByRole('textbox', { name: 'Note name' });
        await expect(editor).toHaveCount(0);

        // The first command mounts the editor. The second focuses the existing field.
        for (const text of ['New', ' note']) {
          await trigger.press('Enter');
          await panel.getByRole('button', { name: 'Rename' }).click();
          await expect(panel).toHaveCount(0);
          await expect(trigger).toHaveAttribute('aria-expanded', 'false');
          await expect(editor).toBeFocused();
          await page.keyboard.type(text);
        }

        await expect(editor).toHaveValue('New note');
        await expect(editor).toBeFocused();
      });
    }

    test(`disabling the native trigger in a slot restores focus before nextTick at ${width}px`, async ({
      mount, page,
    }) => {
      await page.setViewportSize({ width, height: 760 });
      const root = await mount(story, { commands: true, restore: 'editor' });
      const button = root.getByRole('button', { name: 'Open panel' });
      await button.press('Enter');
      await page.getByRole('button', { name: 'Lock trigger' }).press('Enter');
      await expect(button).toBeDisabled();
      await expect(root.getByTestId('returns')).toHaveText('[true]');
      await expect(root.getByTestId('restored')).toHaveText('true');
      await expect(root.getByRole('textbox', { name: 'Note name' })).toBeFocused();
    });

    test(`only accepted changes affect focus, controls and layer lifetime at ${width}px`, async ({ page, mount }) => {
      await page.setViewportSize({ width, height: 760 });
      const root = await mount(story, { reject: true });
      const trigger = root.getByRole('button', { name: 'Open panel' });
      const panel = page.getByRole('dialog', { name: 'Details' });
      const input = panel.getByRole('textbox');
      await trigger.press('Enter');
      await expect(root.getByTestId('requests')).toHaveText('1');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).not.toHaveAttribute('aria-controls');
      await expect(trigger).toBeFocused();
      await expect(panel).toHaveCount(0);

      await root.update();
      await trigger.press('Space');
      await expect(input).toBeFocused();
      await root.update({ reject: true });
      await page.keyboard.press('Escape');
      await expect(root.getByTestId('requests')).toHaveText('3');
      await expect(input).toBeFocused();
      await expect(root.locator('[aria-expanded]')).toHaveAttribute('aria-controls', await panel.getAttribute('id') ?? '');
      await root.update();
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(trigger).not.toHaveAttribute('aria-controls');
      await expect(panel).toHaveCount(0);

      await trigger.click();
      await expect(input).toBeFocused();
      await root.unmount();
      await expect(panel).toHaveCount(0);
      await expect(page.locator('#gallery')).not.toHaveAttribute('inert');
      await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
    });
  }

  for (const selectTrigger of ['dom', 'base', 'custom']) {
    test(`a second activation of a select-only ${selectTrigger} trigger requests only a close`, async ({ mount, page }) => {
      const root = await mount(story, { combobox: 'select-only', selectTrigger });
      const trigger = root.getByRole(selectTrigger === 'custom' ? 'button' : 'combobox', { name: 'Search' });
      const list = page.getByRole('listbox');

      await trigger.click();
      await expect(list).toBeVisible();
      await trigger.click();
      await expect(root.getByTestId('requests')).toHaveText('2');
      await expect(list).toHaveCount(0);
      await expect(trigger).toBeFocused();
    });
  }

  for (const selectTrigger of ['dom', 'base']) {
    test(`select-only ${selectTrigger} links the focused combobox to the current option`, async ({ mount, page }) => {
      const props = { combobox: 'select-only', selectTrigger };
      const root = await mount(story, props);
      const trigger = root.getByRole('combobox', { name: 'Search' });
      const list = page.getByRole('listbox', { name: 'Results' });
      const options = list.getByRole('option');

      await expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).not.toHaveAttribute('aria-autocomplete');
      await expect(trigger).not.toHaveAttribute('aria-controls');
      await expect(trigger).not.toHaveAttribute('aria-activedescendant');

      await trigger.press('Home');
      await expect(list).toBeVisible();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(list).toHaveId(/\S/);
      await expect(trigger).toHaveAttribute('aria-controls', await list.getAttribute('id') ?? '');

      const firstId = await options.first().getAttribute('id') ?? '';
      await expect(trigger).toHaveAttribute('aria-activedescendant', firstId);

      await page.keyboard.press('ArrowDown');
      await expect(trigger).not.toHaveAttribute('aria-activedescendant', firstId);
      await expect(trigger).toHaveAttribute('aria-activedescendant', await options.nth(1).getAttribute('id') ?? '');
      await root.update({ ...props, items: ['Three'] });
      await expect(options).toHaveCount(1);
      await expect(trigger).toHaveAttribute('aria-activedescendant', await options.getAttribute('id') ?? '');
      await expect(trigger).toBeFocused();

      await page.keyboard.press('Escape');
      await expect(list).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).not.toHaveAttribute('aria-controls');
      await expect(trigger).not.toHaveAttribute('aria-activedescendant');
    });
  }

  test('releasing outside the select-only trigger keeps focus and the list open', async ({ mount, page }) => {
    const root = await mount(story, { combobox: 'select-only', selectTrigger: 'base' });
    const trigger = root.getByRole('combobox', { name: 'Search' });
    const list = page.getByRole('listbox');

    await trigger.click();
    await expect(list).toBeVisible();
    await trigger.hover();
    await page.mouse.down();
    await page.mouse.move(2, 2);
    await page.mouse.up();
    await expect(trigger).toBeFocused();
    await expect(list).toBeVisible();
    await expect(root.getByTestId('requests')).toHaveText('1');
  });

  for (const change of [{ removed: true }, { version: 1 }]) {
    const action = change.removed === true ? 'removing' : 'replacing';

    test(`${action} a focused select-only trigger restores focus to the fallback`, async ({ mount, page }) => {
      const props = { combobox: 'select-only', restore: 'fallback' };
      const root = await mount(story, props);
      const trigger = root.getByRole('combobox');
      const list = page.getByRole('listbox');

      await trigger.press('ArrowDown');
      await expect(list).toBeVisible();
      await expect(trigger).toBeFocused();
      await root.update({ ...props, ...change });
      await expect(list).toHaveCount(0);
      await expect(root.getByRole('button', { name: 'Show' })).toBeFocused();
      await expect(root.getByTestId('returns')).toHaveText('[false]');
    });
  }

  test('leaving a select-only trigger preserves external focus despite a fallback', async ({ mount, page }) => {
    const root = await mount(story, { combobox: 'select-only', restore: 'fallback' });
    const external = root.getByRole('button', { name: 'External' });
    const list = page.getByRole('listbox');

    await root.getByRole('combobox').press('ArrowDown');
    await expect(list).toBeVisible();
    await external.focus();
    await expect(list).toHaveCount(0);
    await expect(external).toBeFocused();
    await expect(root.getByTestId('returns')).toHaveText('[]');
  });

  for (const combobox of ['select-only', 'editable']) {
    test(`direct and inherited disabled close a focused ${combobox} and prevent reopening`, async ({ mount, page }) => {
      const props = { combobox, restore: 'fallback' };
      const root = await mount(story, props);
      const trigger = root.getByRole('combobox');
      const list = page.getByRole('listbox');
      const show = root.getByRole('button', { name: 'Show' });

      for (const blocked of [{ disabled: true }, { fieldsetDisabled: true }, { blocked: true }]) {
        await root.update(props);
        await trigger.press('ArrowDown');
        await expect(list).toBeVisible();
        await expect(trigger).toBeFocused();
        await root.update({ ...props, ...blocked });
        await expect(list).toHaveCount(0);
        await expect(trigger).toHaveAttribute('aria-expanded', 'false');
        await expect(show).toBeFocused();
        await show.click();
        await expect(root.getByTestId('model')).toHaveText('false');
        await expect(list).toHaveCount(0);
      }

      await root.update(props);
      await trigger.press('ArrowDown');
      await expect(list).toBeVisible();

      // Outside Vue, the trigger's own disabled attribute does not change.
      await root.locator('fieldset').evaluate((fieldset: HTMLFieldSetElement) => {
        fieldset.disabled = true;
      });

      await expect(list).toHaveCount(0);
      await expect(show).toBeFocused();
      await expect(root.getByTestId('returns')).toHaveText('[true,true,true,true]');
    });
  }

  for (const width of [390, 1080]) {
    test(`fallback receives the original trigger on disable, replacement and removal at ${width}px`, async ({
      mount, page,
    }) => {
      await page.setViewportSize({ width, height: 760 });
      const props = { restore: 'fallback' };
      const root = await mount(story, props);
      const trigger = root.getByRole('button', { name: 'Open panel' });
      const panel = page.getByRole('dialog', { name: 'Details' });

      for (const change of [{ disabled: true }, { blocked: true }, { version: 1 }, { removed: true }]) {
        await root.update(props);
        await trigger.press('Enter');
        await expect(panel.getByRole('textbox')).toBeFocused();
        await root.update({ ...props, ...change });
        await expect(panel).toHaveCount(0);
        await expect(root.getByRole('button', { name: 'Show' })).toBeFocused();
      }

      await expect(root.getByTestId('returns')).toHaveText('[true,true,false,false]');
    });
  }

  test('null and an unavailable explicit destination never fall back to the trigger', async ({ mount, page }) => {
    const root = await mount(story, { restore: 'fallback' });
    const trigger = root.getByRole('button', { name: 'Open panel' });
    const panel = page.getByRole('dialog', { name: 'Details' });

    for (const restore of ['none', 'unavailable']) {
      await root.update({ restore });
      await trigger.press('Enter');
      await expect(panel.getByRole('textbox')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      await expect(trigger).not.toBeFocused();
    }

    await expect(root.getByTestId('returns')).toHaveText('[true,true]');
  });

  test('renaming from a child modal releases the parent before the editor takes focus', async ({ mount, page }) => {
    await page.setViewportSize({ width: 1080, height: 760 });
    const root = await mount(story, { commands: true });
    await root.getByRole('button', { name: 'Open panel' }).press('Enter');
    await page.getByRole('button', { name: 'More' }).press('Enter');
    const child = page.getByRole('dialog', { name: 'Child' });
    await expect(child).toHaveAttribute('aria-modal', 'true');
    await child.getByRole('button', { name: 'Rename' }).press('Enter');
    await expect(page.getByRole('dialog', { includeHidden: true })).toHaveCount(0);
    await expect(page.locator('#gallery')).not.toHaveAttribute('inert');
    await page.keyboard.type('New');
    await expect(root.getByRole('textbox', { name: 'Note name' })).toHaveValue('New');
  });

  test('closing and reopening the active modal in one tick keeps focus inside', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 760 });
    const root = await mount(story, { commands: true, restore: 'opener' });
    const trigger = root.getByRole('button', { name: 'Open panel' });
    await trigger.press('Enter');
    const panel = page.getByRole('dialog', { name: 'Details' });
    const reopen = panel.getByRole('button', { name: 'Reopen' });
    await reopen.press('Enter');
    await expect(root.getByTestId('requests')).toHaveText('3');
    await expect(reopen).toBeFocused();
    await expect(root.getByTestId('returns')).toHaveText('[]');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(panel).toHaveCount(0);
    await expect(root.getByTestId('returns')).toHaveText('[true]');
  });

  test('a late native target, replacement and rejected removal never leave an orphan', async ({ mount, page }) => {
    const root = await mount(story, { available: false });
    const panel = page.getByRole('dialog', { name: 'Details' });
    const trigger = root.getByRole('button', { name: 'Open panel' });
    await root.getByRole('button', { name: 'External' }).click();
    await expect(panel).toHaveCount(0);
    await root.update();
    await expect(panel.getByRole('textbox')).toBeFocused();

    await root.update({ version: 1 });
    await expect(panel).toHaveCount(0);
    await expect(root.getByTestId('model')).toHaveText('false');
    await trigger.click();
    await expect(panel).toBeVisible();

    await root.update({ removed: true, reject: true });
    await expect(root.getByTestId('model')).toHaveText('true');
    await expect(panel).toHaveCount(0);
    await root.update();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();
    await expect(panel).toBeVisible();

    await root.update({ disabled: true });
    await expect(panel).toHaveCount(0);
    await expect(trigger).toBeDisabled();
    await root.update();
    await trigger.click();
    await expect(panel).toBeVisible();
    await root.update({ blocked: true });
    await expect(panel).toHaveCount(0);
    await root.getByRole('button', { name: 'Show' }).click();
    await expect(root.getByTestId('model')).toHaveText('false');
  });

  test('cancelled clicks, same-tick requests, outside pointer and focus', async ({ mount, page }) => {
    const root = await mount(story, { restore: 'fallback' });
    const trigger = root.getByRole('button', { name: 'Open panel' });
    const panel = page.getByRole('dialog', { name: 'Details' });
    const external = root.getByRole('button', { name: 'External' });
    await trigger.click({ modifiers: ['Alt'] });
    await expect(root.getByTestId('requests')).toHaveText('0');
    await root.getByRole('button', { name: 'Cycle' }).click();
    await expect(root.getByTestId('model')).toHaveText('false');
    await expect(panel).toHaveCount(0);
    await root.getByRole('button', { name: 'Show' }).click();
    await expect(panel.getByRole('textbox')).toBeFocused();
    await external.focus();
    await expect(panel).toHaveCount(0);
    await expect(external).toBeFocused();
    await external.press('Enter');
    await expect(panel).toBeVisible();
    await page.mouse.click(2, 2);
    await expect(panel).toHaveCount(0);
    await expect(trigger).not.toBeFocused();
    await expect(root.getByTestId('returns')).toHaveText('[]');
  });

  test('Tab follows the trigger order, nested Escape closes one panel', async ({ mount, page }) => {
    const root = await mount(story, { restore: 'fallback' });
    const trigger = root.getByRole('button', { name: 'Open panel' });
    await trigger.press('Enter');
    const panel = page.getByRole('dialog', { name: 'Details' });
    const more = panel.getByRole('button', { name: 'More' });
    await expect(panel.getByRole('textbox')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(more).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Done' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(more).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(panel.getByRole('button', { name: 'Finish' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(root.getByRole('button', { name: 'Cycle' })).toBeFocused();
    await expect(panel).toHaveCount(0);
    await trigger.click();
    await expect(panel.getByRole('textbox')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(trigger).toBeFocused();
    await expect(panel).toHaveCount(0);
    await expect(root.getByTestId('returns')).toHaveText('[]');
  });

  test('presentation is fixed until close and the mobile layer contains focus and scroll', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 740 });
    const root = await mount(story, { tall: true });
    const trigger = root.getByRole('button', { name: 'Open panel' });
    const panel = page.getByRole('dialog', { name: 'Details' });
    await trigger.click();
    await expect(panel.getByRole('textbox')).toBeFocused();
    await expect(panel).toHaveAttribute('aria-modal', 'true');
    await expect(page.locator('#gallery')).toHaveAttribute('inert');
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
    await panel.getByRole('button', { name: 'Finish' }).press('Tab');
    await expect(panel.getByRole('button').first()).toBeFocused();
    await page.setViewportSize({ width: 900, height: 740 });
    await expect(panel).toHaveAttribute('aria-modal', 'true');
    await page.mouse.click(2, 2);
    await expect(trigger).toBeFocused();
    await trigger.press('Enter');
    await expect(panel).toBeVisible();
    await expect(panel).not.toHaveAttribute('aria-modal');
    await page.setViewportSize({ width: 390, height: 740 });
    await expect(panel).not.toHaveAttribute('aria-modal');
    await expect(page.locator('#gallery')).not.toHaveAttribute('inert');
  });
});
