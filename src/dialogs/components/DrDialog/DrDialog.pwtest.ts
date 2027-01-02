import { expect, test } from '~/tests/playwright/fixtures';

const lifecycle = 'dialogs/components/DrDialog/DrDialogLifecycle/DrDialogLifecycle';
const gallery = 'dialogs/components/DrDialog/DrDialogGallery';

test.describe('DrDialog', () => {
  test('a wide, tall dialog keeps its outer spacing under CSS zoom', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 640 });
    const root = await mount(gallery);
    const dialog = page.getByRole('dialog', { name: 'Activity log' });
    const close = dialog.getByRole('button', { name: 'Close', exact: true });
    const spacing = 12;
    const zoom = 1.25;
    const inset = spacing * zoom;

    await page.addStyleTag({ content: `:root { zoom: ${zoom}; --dr-space-medium: ${spacing}px; }` });
    await root.getByRole('button', { name: 'Activity log' }).click();
    await expect(dialog).toBeVisible();

    const margins = await dialog.evaluate((element) => {
      const { left, top, right, bottom } = element.getBoundingClientRect();

      return [left, top, innerWidth - right, innerHeight - bottom];
    });

    expect(margins).toStrictEqual([inset, inset, inset, inset]);
    await expect(close).toBeInViewport({ ratio: 1 });
    await expect(dialog.getByRole('button', { name: 'Done' })).toBeInViewport({ ratio: 1 });
    await close.click();
    await expect(dialog).toHaveCount(0);
  });

  test('a declined request keeps its layer and reads the current mode', async ({ mount, page }) => {
    const root = await mount(lifecycle, { open: true });
    const dialog = page.getByRole('dialog', { name: 'Controlled editor' });
    const field = dialog.getByRole('textbox', { name: 'Local field' });
    const close = dialog.getByRole('button', { name: 'Close', exact: true });
    const requests = root.locator('output');
    await field.fill('unsaved');
    await field.press('Escape');
    await expect(requests).toHaveText('1');
    await expect(field).toBeFocused();
    await page.mouse.click(2, 2);
    await expect(requests).toHaveText('2');
    await expect(field).toBeFocused();
    await close.click();
    await expect(requests).toHaveText('3');

    await root.update({ open: true, mode: 'explicit', contextLabel: 'Updated field' });
    const updated = dialog.getByRole('textbox', { name: 'Updated field' });
    await expect(close).toHaveCount(0);
    await expect(updated).toHaveValue('unsaved');
    await updated.press('Escape');
    await page.mouse.click(2, 2);
    await expect(updated).toBeFocused();
    await expect(requests).toHaveText('3');
    await expect(root.getByTestId('background')).toHaveAttribute('inert');

    await root.update({ open: true, mode: 'dismissible' });
    await close.click();
    await expect(requests).toHaveText('4');
    await expect(field).toHaveValue('unsaved');
    await root.update({ open: false, mode: 'explicit' });
    await expect(dialog).toHaveCount(0);
    await expect(root.getByRole('button', { name: 'Return here' })).toBeFocused();
    await expect(requests).toHaveText('4');
    await root.update({ open: true });
    await expect(field).toHaveValue('');
  });

  test('uses the supplied role, title and description as given', async ({ mount, page }) => {
    const root = await mount(lifecycle, { open: true, title: '', aria: { role: 'alertdialog' } });
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName('');
    const heading = dialog.getByRole('heading');
    await expect(heading).toHaveAttribute('id', await dialog.getAttribute('aria-labelledby') ?? '');
    await expect(dialog).not.toHaveAttribute('aria-describedby');
    await root.update({ open: true, title: 'Decision', description: '' });
    const updated = page.getByRole('dialog', { name: 'Decision' });
    await expect(updated).toBeVisible();
    const descriptionId = await updated.getAttribute('aria-describedby');
    await expect(updated).toHaveAttribute('aria-describedby', /.+/);
    await expect(updated.locator('p')).toHaveAttribute('id', descriptionId ?? '');
    await expect(updated.locator('p')).toBeEmpty();
    await expect(root.locator('output')).toHaveText('0');
  });

  test('wraps long descriptions in both APIs and keeps wide slot content scrollable', async ({ mount, page }) => {
    const noteTitle = 'W'.repeat(96);
    const props = { title: 'Delete note?', description: noteTitle };
    const root = await mount(lifecycle, { ...props, open: false });
    const dialog = page.getByRole('dialog', { name: props.title });
    const body = dialog.locator('.DrDialogSurface__body');
    const paragraph = dialog.getByRole('paragraph');

    async function expectDescriptionWraps() {
      await expect(paragraph).toHaveText(noteTitle);

      const lineCount = await paragraph.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);

        return range.getClientRects().length;
      });

      expect(lineCount).toBeGreaterThan(1);
      expect(await body.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
    }

    await root.getByRole('button', { name: 'Open confirmation' }).click();
    await expectDescriptionWraps();
    await dialog.getByRole('button', { name: 'Cancel' }).click();

    await root.update({ ...props, open: true });
    await expectDescriptionWraps();

    await root.update({ ...props, open: true, contextLabel: noteTitle });
    expect(await body.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeGreaterThan(0);
  });

  test('late readiness, forced host loss and KeepAlive require a fresh opening', async ({ mount, page }) => {
    const root = await mount(lifecycle, { open: true, ready: false });
    const dialog = page.getByRole('dialog', { name: 'Controlled editor' });
    const requests = root.locator('output');
    await expect(dialog).toHaveCount(0);
    await root.update({ open: false, ready: true });
    await expect(dialog).toHaveCount(0);
    await root.update({ open: true, ready: false });
    await root.update({ open: true, ready: true, mode: 'explicit' });
    await expect(dialog).toBeVisible();
    await root.update({ open: true, ready: false, mode: 'explicit' });
    await expect(requests).toHaveText('1');
    await expect(dialog).toHaveCount(0);
    await expect(root.getByTestId('background')).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    await root.update({ open: true, ready: true });
    await expect(dialog).toHaveCount(0);

    await root.update({ open: false });
    await root.update({ open: true, outsideFocus: true });
    await expect(dialog.getByRole('heading')).toBeFocused();
    await root.update({ open: true, active: false });
    await expect(requests).toHaveText('2');
    await expect(dialog).toHaveCount(0);
    await root.update({ open: true });
    await expect(dialog).toHaveCount(0);
    await root.update({ open: false });
    await root.update({ open: true });
    await expect(dialog).toBeVisible();
    await root.unmount();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  });

  test('KeepAlive deactivation cancels a pending opening', async ({ mount, page }) => {
    const root = await mount(lifecycle, { open: true, ready: false });
    const requests = root.locator('output');
    const dialog = page.getByRole('dialog', { name: 'Controlled editor' });
    await root.update({ open: true, ready: false, active: false });
    await expect(requests).toHaveText('1');
    await root.update({ open: true, active: true });
    await expect(dialog).toHaveCount(0);
    await root.update({ open: false });
    await root.update({ open: true, mode: 'explicit' });
    await expect(dialog).toBeVisible();
    await root.unmount();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
  });

  test('invalid background resets once and a nested return target cannot escape the remaining dialog', async ({ mount, page }) => {
    const root = await mount(lifecycle, { open: true, invalidRoot: true });
    const requests = root.locator('output');
    await expect(requests).toHaveText('1');
    await root.update({ open: true });
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await root.update({ open: false });
    await root.update({ open: true });
    const outer = page.getByRole('dialog', { name: 'Controlled editor' });
    const trigger = outer.getByRole('button', { name: 'Open child' });
    await trigger.press('Enter');
    const child = page.getByRole('dialog', { name: 'Child' });
    await expect(child).toBeVisible();
    await expect(outer).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(child).toHaveCount(0);
    await expect.poll(() => outer.evaluate((panel) => panel.contains(panel.ownerDocument.activeElement))).toBe(true);
    await expect(requests).toHaveText('1');
  });

  test('a confirmation names and describes the action and returns focus when its opener disappears', async ({ mount, page }) => {
    const root = await mount(gallery);
    await root.getByRole('button', { name: 'Delete draft' }).press('Enter');
    const prompt = page.getByRole('alertdialog', { name: 'Delete draft?' });
    await expect(prompt).toHaveAccessibleDescription(/permanently removed/);
    await expect(prompt.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await prompt.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(prompt).toHaveCount(0);
    await expect(root.getByRole('heading', { name: 'Projects' })).toBeFocused();
  });

  test('a mobile Select returns to the public form and saving owns its visibility', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 750 });
    const root = await mount(gallery);
    await root.getByRole('button', { name: 'Edit project' }).click();
    const form = page.getByRole('dialog', { name: 'Edit project' });
    const select = form.getByRole('combobox', { name: 'File format' });
    await select.press('Enter');
    const picker = page.getByRole('dialog', { name: 'File format' });
    await picker.getByRole('option', { name: 'Plain text' }).click();
    await expect(select).toBeFocused();
    await form.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(form.getByRole('button', { name: 'Close', exact: true })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(form).toBeVisible();
    await expect(form).toHaveCount(0);
    await expect(root.getByText('Field notes · Plain text')).toBeVisible();
  });
});
