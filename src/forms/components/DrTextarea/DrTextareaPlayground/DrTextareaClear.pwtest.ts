import { expect, test } from '~/tests/playwright/fixtures';

test.describe('DrTextarea clear', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('a tap clears the text without blurring and refocusing the editor', async ({ mount }) => {
    const root = await mount('forms/components/DrTextarea/DrTextareaPlayground/DrTextareaPlayground', {
      mode: 'textarea',
      actions: 'none',
    });

    const textarea = root.getByRole('textbox');
    const clear = root.getByRole('button', { name: 'Clear Source' });

    await textarea.fill('Notes');
    await clear.tap();
    await expect(textarea).toHaveValue('');
    await expect(textarea).toBeFocused();
    await expect(root.getByTestId('focus-count')).toHaveText('1');
    await expect(clear).toHaveCount(0);
  });
});
