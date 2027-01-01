import { readSelection, selectInputRange } from '@/forms/components/DrInput/DrInputMasking/playwright.support';
import { expect, test } from '~/tests/playwright/fixtures';

test.describe('Disabled field actions', () => {
  test.use({ hasTouch: true });

  for (const action of ['click', 'tap'] as const) {
    test(`a ${action} on a disabled action preserves another field's draft and selection`, async ({ mount }) => {
      const root = await mount('forms/components/DrControl/DrControlDisabledActions');
      const draft = root.getByRole('spinbutton', { name: 'Draft' });

      await draft.pressSequentially('-');
      await expect(draft).toHaveValue('-');
      await selectInputRange(draft, 0, 1);

      for (const name of [
        'Increase Amount', 'Switch Time to PM', 'Clear City', 'Clear Notes', 'Clear Color',
        'Increase Disabled amount', 'Switch Disabled time to PM',
      ]) {
        const button = root.getByRole('button', { name, exact: true });
        await expect(button).toBeDisabled();
        // Force only this action so Playwright does not wait for the disabled button to become enabled.
        await button[action]({ force: true });
        await expect(draft).toBeFocused();
        await expect(draft).toHaveValue('-');
        expect(await readSelection(draft)).toStrictEqual([0, 1]);
        await expect(root.getByTestId('events')).toHaveText('focus');
      }
    });
  }
});
