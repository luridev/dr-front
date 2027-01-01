import { readSelection, selectInputRange } from '@/forms/components/DrInput/DrInputMasking/playwright.support';
import { expect, test } from '~/tests/playwright/fixtures';

test.describe('DrInputTime period', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('a tap switches the period once and preserves focus and selection', async ({ mount }) => {
    const root = await mount('forms/components/DrInputTime/DrInputTimeGallery', { smallestUnit: 'nanosecond' });
    const input = root.getByRole('textbox', { name: 'Minutes', exact: true });
    const locale = root.getByRole('combobox', { name: 'Locale' });
    const model = root.getByTestId('time-gallery-model');

    await selectInputRange(input, 3, 5);
    await root.getByRole('button', { name: 'Switch Minutes to AM' }).tap();
    await expect(model).toHaveText('11:45:56.123456789');
    await expect(model).toHaveAttribute('data-updates', '1');
    await expect(input).toBeFocused();
    expect(await readSelection(input)).toStrictEqual([3, 5]);

    await locale.focus();
    await root.getByRole('button', { name: 'Switch Minutes to PM' }).tap();
    await expect(model).toHaveText('23:45:56.123456789');
    await expect(model).toHaveAttribute('data-updates', '2');
    await expect(locale).toBeFocused();

    const readOnly = root.getByRole('button', { name: 'Switch Read-only time to AM' });

    await expect(readOnly).toBeDisabled();
    // eslint-disable-next-line playwright/no-force-option -- Probe focus loss on a disabled button.
    await readOnly.tap({ force: true });
    await expect(locale).toBeFocused();
    await expect(model).toHaveAttribute('data-updates', '2');
  });
});
