import { readSelection } from '@/forms/components/DrInput/DrInputMasking/playwright.support';
import { expect, test } from '~/tests/playwright/fixtures';

test.describe('DrInputBaseGallery', () => {
  test('composes a labelled field and exposes the editable part of a filename', async ({ mount }) => {
    const root = await mount('forms/components/DrInputBase/DrInputBaseGallery');
    const filter = root.getByRole('textbox', { name: 'Filter files' });
    const filename = root.getByRole('textbox', { name: 'File name' });

    await filter.fill('sketch');
    await expect(root.getByRole('listitem')).toHaveCount(1);
    await root.getByRole('button', { name: 'Clear Filter files' }).click();
    await expect(filter).toBeFocused();
    await expect(filter).toHaveValue('');

    await root.getByRole('button', { name: 'Clear composed folder' }).click();

    const folders = root.getByRole('textbox', { name: /Folder/ });

    await expect(folders).toHaveCount(2);

    for (const folder of await folders.all()) {
      await expect(folder).toHaveValue('');
      await expect(folder).toHaveAttribute('aria-invalid', 'true');
      await expect(folder).toHaveAccessibleDescription(/.+/);
    }

    await filename.fill('draft');
    await root.getByRole('button', { name: 'Select name' }).click();
    await expect(filename).toBeFocused();
    expect(await readSelection(filename)).toStrictEqual([0, 5]);
    await root.getByRole('button', { name: 'Move caret to end' }).click();
    expect(await readSelection(filename)).toStrictEqual([5, 5]);

    await root.getByRole('button', { name: 'Restore original name' }).click();
    await expect(filename).toBeFocused();
    await expect(filename).not.toHaveValue('draft');
    const length = (await filename.inputValue()).length;

    expect(await readSelection(filename)).toStrictEqual([length, length]);
  });
});
