import { expect, test } from '~/tests/playwright/fixtures';

const story = 'overlays/components/DrDropdown/DrDropdownGallery';

test.describe('DrDropdown Gallery', () => {
  test('the select-only trigger keeps its label when a mobile dialog changes the value', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    const root = await mount(story);
    const trigger = root.getByRole('combobox', { name: 'Copy destination', includeHidden: true });
    const dialog = page.getByRole('dialog', { name: 'Copy destination' });
    const list = dialog.getByRole('listbox', { name: 'Copy destination' });

    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await trigger.click();
    await expect(list).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(trigger).toHaveAttribute('aria-controls', await dialog.getAttribute('id') ?? '');
    await expect(trigger).not.toHaveAttribute('aria-activedescendant');

    const option = list.getByRole('option', { selected: false }).first();
    const value = await option.innerText();
    await option.click();
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toHaveText(value);
    await expect(trigger).toHaveAccessibleName('Copy destination');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).not.toHaveAttribute('aria-controls');
  });

  test('an active suggestion stays linked to the editor without claiming text or IME keys', async ({ mount, page }) => {
    const root = await mount(story);
    const input = root.getByRole('combobox', { name: 'Find a notebook' });
    const list = page.getByRole('listbox');
    await expect(input).toHaveAccessibleDescription(/arrow keys/);
    await expect(input).toHaveAttribute('aria-autocomplete', 'list');
    await expect(input).not.toHaveAttribute('aria-controls');
    await input.press('ArrowUp');
    await expect(list).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute('aria-controls', await list.getAttribute('id') ?? '');
    await expect(input).toHaveAttribute('aria-activedescendant', await list.getByRole('option').last().getAttribute('id') ?? '');
    await page.keyboard.press('ArrowDown');
    await expect(input).toHaveAttribute('aria-activedescendant', await list.getByRole('option').first().getAttribute('id') ?? '');

    await input.dispatchEvent('compositionstart');
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowDown');
    await input.dispatchEvent('compositionend');
    await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
    await input.dispatchEvent('keydown', { key: 'Escape', keyCode: 229 });
    await expect(input).toHaveAttribute('aria-activedescendant', await list.getByRole('option').first().getAttribute('id') ?? '');
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('Field notes');
    await expect(input).toBeFocused();
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(input).not.toHaveAttribute('aria-controls');

    await input.fill('Travel');
    await input.press('Home');
    await input.press('ArrowRight');
    await input.press('Space');
    await expect(input).toHaveValue('T ravel');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await input.press('Backspace');
    await expect(list.getByRole('option')).toHaveCount(1);
    await list.getByRole('option').click();
    await expect(input).toHaveValue('Travel notes');
    await expect(input).toBeFocused();
    await expect(list).toHaveCount(0);
    await input.press('ArrowDown');
    await expect(list).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(list).toHaveCount(0);
    await expect(input).not.toBeFocused();
  });

  test('icon, custom and controlled triggers open independently', async ({ mount, page }) => {
    const root = await mount(story);
    const icon = root.getByRole('button', { name: 'Reading preferences' });
    const notebook = root.getByRole('button', { name: 'Field notes' });
    await icon.click();
    await expect(page.getByRole('checkbox', { name: 'Larger text' })).toBeFocused();
    await notebook.click();
    await expect(icon).toHaveAttribute('aria-expanded', 'false');
    await expect(notebook).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('dialog')).toHaveAccessibleName('Field notes');
    await expect(page.getByRole('dialog')).toHaveCount(1);
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(notebook).toBeFocused();
    await root.getByRole('button', { name: 'Open from outside' }).click();
    const editor = page.getByRole('textbox', { name: 'Note title' });
    await expect(editor).toBeFocused();
    await editor.fill('New title');
    await page.getByRole('button', { name: 'Save' }).click();
    const edit = root.getByRole('button', { name: 'Edit note' });
    await expect(edit).toBeFocused();
    await expect(edit).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(edit).not.toHaveAttribute('aria-activedescendant');
    await expect(root.getByText('New title')).toBeVisible();
  });

  test('a mobile panel without a title uses its trigger name and focuses the close button', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    const root = await mount(story);
    const notebook = root.getByRole('button', { name: 'Field notes' });
    await notebook.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Field notes' });
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog).not.toHaveAttribute('aria-labelledby');
    await expect(dialog.getByRole('heading', { includeHidden: true })).toHaveCount(0);
    const close = dialog.getByRole('button', { name: 'Close' });
    await expect(close).toBeFocused();
    await close.press('Tab');
    await expect(dialog.getByRole('checkbox')).toBeFocused();
    await close.click();
    await expect(notebook).toBeFocused();
    await expect(notebook).not.toHaveAttribute('aria-controls');
    await expect(dialog).toHaveCount(0);
  });

  for (const width of [390, 1080]) {
    test(`focus and Escape stay within the top layer at ${width}px`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 800 });
      const root = await mount(story);
      const opener = root.getByRole('button', { name: 'Share note' });
      await opener.click();
      const outer = page.getByRole('dialog', { name: 'Share note' });
      const trigger = outer.getByRole('button', { name: 'Sharing options' });
      await trigger.press('Enter');
      const inner = page.getByRole('dialog', { name: 'Sharing options' });
      const action = inner.getByRole('button', { name: 'Apply' });
      await expect(action).toBeVisible();
      await action.dispatchEvent('keydown', { key: 'Escape', isComposing: true });
      await expect(action).toBeVisible();
      const preview = inner.getByRole('button', { name: 'Preview notification' });
      await preview.press('Enter');
      const dialog = page.getByRole('dialog', { name: 'Notification preview' });
      await dialog.getByRole('checkbox').uncheck();
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(preview).toBeDisabled();
      await expect(action).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(inner).toHaveCount(0);
      await page.keyboard.press('Escape');
      await expect(outer).toHaveCount(0);
      await expect(opener).toBeFocused();
    });
  }

  test('Tab after a floating panel in a dialog resumes at the next control', async ({ mount, page }) => {
    const root = await mount(story);
    await root.getByRole('button', { name: 'Share note' }).click();
    const outer = page.getByRole('dialog', { name: 'Share note' });
    await outer.getByRole('button', { name: 'Sharing options' }).press('Enter');
    const inner = outer.getByRole('dialog', { name: 'Sharing options' });
    await expect(inner.getByRole('checkbox')).toBeFocused();
    await inner.getByRole('button', { name: 'Apply' }).press('Tab');
    const next = outer.getByRole('button', { name: 'Close preview' });
    await expect(next).toBeFocused();
    await expect(inner).toHaveCount(0);

    await next.evaluate((element: HTMLButtonElement) => {
      element.disabled = true;
    });

    await outer.getByRole('button', { name: 'Sharing options' }).press('Enter');
    await expect(inner.getByRole('checkbox')).toBeFocused();
    await inner.getByRole('button', { name: 'Apply' }).press('Tab');
    await expect(outer.getByRole('button').first()).toBeFocused();
    await expect(inner).toHaveCount(0);
  });
});
