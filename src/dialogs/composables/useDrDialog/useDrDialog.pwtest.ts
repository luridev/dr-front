import { expect, test } from '~/tests/playwright/fixtures';

const gallery = 'dialogs/composables/useDrDialog/DrDialogServiceGallery';
const lifecycle = 'dialogs/composables/useDrDialog/DrDialogServiceLifecycle';

test.describe('useDrDialog', () => {
  test('focuses the message action, blocks implicit dismissal and restores its opener', async ({ mount, page }) => {
    const root = await mount(gallery);
    const opener = root.getByRole('button', { name: 'Import summary' });
    await opener.press('Enter');
    const message = page.getByRole('dialog', { name: 'Import complete' });
    const ok = message.getByRole('button', { name: 'OK' });
    await expect(message).toHaveAccessibleDescription('Twelve notes were imported.');
    await expect(message.getByRole('button')).toHaveCount(1);
    await expect(ok).toBeFocused();
    await ok.press('Escape');
    await page.mouse.click(2, 2);
    await expect(ok).toBeFocused();
    await ok.press('Enter');
    await expect(root.locator('output')).toHaveText('Summary acknowledged');
    await expect(opener).toBeFocused();
  });

  test('uses the caller’s live language and keeps confirmation explicit by default', async ({ mount, page }) => {
    const root = await mount(lifecycle, { language: 'ru' });
    const opener = root.getByRole('button', { name: 'Archive project' });
    await opener.press('Enter');
    const prompt = page.getByRole('dialog', { name: 'Archive project?' });
    const cancel = prompt.getByRole('button', { name: 'Отмена' });
    const ok = prompt.getByRole('button', { name: 'OK' });
    await expect(cancel).toBeFocused();
    await expect(cancel).toHaveClass(/DrButton_variant_outline/);
    await expect(ok).toHaveClass(/DrButton_variant_solid/);
    await expect(ok).toHaveClass(/DrButton_size_medium/);
    await expect(prompt.getByRole('button')).toHaveCount(2);
    await page.keyboard.press('Escape');
    await page.mouse.click(2, 2);
    await expect(cancel).toBeFocused();
    await root.update({ language: 'en' });
    await expect(prompt.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(root.locator('output')).toHaveText('Archive canceled');
    await expect(opener).toBeFocused();
  });

  test('keeps custom button settings independent and treats each dismissal as cancellation', async ({ mount, page }) => {
    const root = await mount(gallery);
    const opener = root.getByRole('button', { name: 'Delete draft' });
    const prompt = page.getByRole('alertdialog', { name: 'Delete draft?' });
    const keep = prompt.getByRole('button', { name: 'Keep draft' });
    const remove = prompt.getByRole('button', { name: 'Delete', exact: true });
    const result = root.locator('output');
    await opener.press('Enter');
    await expect(keep).toBeFocused();
    await expect(keep).toHaveClass(/DrButton_variant_ghost/);
    await expect(remove).toHaveClass(/DrButton_size_small/);
    await expect(prompt.locator('.DrButtonRoot_state_danger').getByRole('button')).toBeEnabled();
    await remove.press('Enter');
    await expect(result).toHaveText('Draft deleted');

    for (const dismiss of [
      () => page.keyboard.press('Escape'),
      () => page.mouse.click(2, 2),
      () => prompt.getByRole('button', { name: 'Close' }).click(),
    ]) {
      await opener.press('Enter');
      await expect(keep).toBeFocused();
      await dismiss();
      await expect(prompt).toHaveCount(0);
      await expect(opener).toBeFocused();
      await expect(result).toHaveText('Draft kept');
    }
  });

  test('awaits consecutive prompts and returns focus to the initiating action', async ({ mount, page }) => {
    const root = await mount(gallery);
    const opener = root.getByRole('button', { name: 'Publish project' });
    await opener.press('Enter');
    await page.getByRole('dialog', { name: 'Publish project?' }).getByRole('button', { name: 'OK' }).press('Enter');
    const done = page.getByRole('dialog', { name: 'Project published' }).getByRole('button', { name: 'Done' });
    await expect(done).toBeFocused();
    await done.press('Enter');
    await expect(root.locator('output')).toHaveText('Publication acknowledged');
    await expect(opener).toBeFocused();
  });

  test('returns to a declarative dialog after a service confirmation', async ({ mount, page }) => {
    const root = await mount(gallery);
    await root.getByRole('button', { name: 'Preferences' }).press('Enter');
    const parent = page.getByRole('dialog', { name: 'Preferences', exact: true });
    const trigger = parent.getByRole('button', { name: 'Reset preferences' });
    await trigger.press('Enter');
    const child = page.getByRole('dialog', { name: 'Reset preferences?' });
    await expect(child.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await child.getByRole('button', { name: 'OK' }).press('Enter');
    await expect(trigger).toBeFocused();
    await expect(root.locator('output')).toHaveText('Preferences reset');
  });

  test('releases a confirmation on KeepAlive deactivation and a message on host loss', async ({ mount, page }) => {
    const root = await mount(lifecycle);
    await root.getByRole('button', { name: 'Archive project' }).press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await root.update({ active: false });
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await root.update({ active: true });
    await expect(root.locator('output')).toHaveText('Archive canceled');
    await root.getByRole('button', { name: 'Import summary' }).press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await root.update({ ready: false });
    await expect(root.locator('output')).toHaveText('Summary acknowledged');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  });
});
