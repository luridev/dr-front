import { expect, test } from '~/tests/playwright/fixtures';

const story = 'feedback/components/DrProgress/DrProgressGallery';

test.describe('DrProgress', () => {
  test('updates between unknown and measured progress on the same operation', async ({ mount }) => {
    const root = await mount(story);
    const bar = root.getByRole('progressbar', { name: 'Copying files' });

    await expect(bar).toHaveJSProperty('position', -1);
    await root.getByRole('button', { name: 'Copy one file' }).click();
    await expect(bar).toHaveJSProperty('position', 1 / 8);
    await root.getByRole('button', { name: 'Restart' }).click();
    await expect(bar).toHaveJSProperty('position', -1);
  });
});
