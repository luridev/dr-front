import { expect, test } from '~/tests/playwright/fixtures';
import type { Page } from '@playwright/test';

const form = 'forms/components/DrInput/DrInputNativeAttributes/DrInputNativeAttributes';
const autocomplete = 'forms/components/DrAutocomplete/DrAutocompleteContract/DrAutocompleteContract';

async function holdKey(page: Page, key: string) {
  await page.keyboard.down(key);
  await page.keyboard.down(key);
  await page.keyboard.down(key);
  await page.keyboard.up(key);
}

test.describe('DrInputBase Enter repeat', () => {
  test('each single-line editor submits once per press, including masked values', async ({ mount, page }) => {
    const root = await mount(form);
    const submissions = root.getByTestId('submissions');
    const fields = ['Plain', 'Masked', 'Number', 'Date', 'Time'];

    for (const [index, label] of fields.entries()) {
      const input = root.getByLabel(label, { exact: true });
      await input.focus();
      await holdKey(page, 'Enter');
      await expect(input).toBeFocused();
      await expect(submissions).toHaveText(String(index * 2 + 1));
      await page.keyboard.press('Enter');
      await expect(submissions).toHaveText(String(index * 2 + 2));
    }
  });

  test('passes the original keys through the consumer and form, including cancelled repeats', async ({ mount, page }) => {
    const root = await mount(form, { cancelEnter: true });
    const input = root.getByLabel('Plain', { exact: true });

    const bubbled = await input.evaluateHandle((element: HTMLInputElement) => {
      const events: Array<boolean> = [];
      element.form?.addEventListener('keydown', (event) => events.push(event.defaultPrevented));

      return events;
    });

    await input.focus();
    await holdKey(page, 'Enter');

    await expect(root.getByTestId('key-events')).toHaveText(JSON.stringify([
      { native: true, repeat: false, defaultPrevented: false },
      { native: true, repeat: true, defaultPrevented: true },
      { native: true, repeat: true, defaultPrevented: true },
    ]));

    expect(await bubbled.jsonValue()).toStrictEqual([true, true, true]);
    await expect(root.getByTestId('submissions')).toHaveText('0');
    await root.update({});
    await page.keyboard.press('Enter');
    await expect(root.getByTestId('submissions')).toHaveText('1');
  });

  test('numpad Enter and a held Enter that moves to another editor do not submit twice', async ({ mount, page }) => {
    const root = await mount(form);
    const submissions = root.getByTestId('submissions');
    await root.getByLabel('Plain', { exact: true }).focus();
    await holdKey(page, 'NumpadEnter');
    await expect(submissions).toHaveText('1');
    await page.keyboard.press('NumpadEnter');
    await expect(submissions).toHaveText('2');
    await page.keyboard.down('Enter');
    await root.getByLabel('Masked', { exact: true }).focus();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(submissions).toHaveText('3');
    await page.keyboard.press('Enter');
    await expect(submissions).toHaveText('4');
  });

  for (const reject of [false, true]) {
    const decision = reject ? 'rejected' : 'accepted';

    test(`holding Enter on the DrInput clear button never submits when clearing is ${decision}`, async ({ mount, page }) => {
      const root = await mount(form, { rejectClear: reject });
      const input = root.getByLabel('Plain', { exact: true });
      await input.focus();
      await page.keyboard.press('Tab');
      await expect(root.getByRole('button', { name: 'Clear Plain' })).toBeFocused();
      await holdKey(page, 'Enter');
      await expect(input).toBeFocused();
      await expect(input).toHaveValue(reject ? 'Initial' : '');
      await expect(root.getByTestId('submissions')).toHaveText('0');
      await page.keyboard.press('Enter');
      await expect(root.getByTestId('submissions')).toHaveText('1');
    });

    test(`holding Enter on the DrAutocomplete clear button never submits when clearing is ${decision}`, async ({ mount, page }) => {
      const root = await mount(autocomplete, { value: 'Lo', response: reject ? 'reject' : undefined });
      const input = root.getByRole('combobox', { name: 'Arrival city' });
      await input.focus();
      await page.keyboard.press('Tab');
      await expect(root.getByRole('button', { name: 'Reset city' })).toBeFocused();
      await holdKey(page, 'Enter');
      await expect(input).toBeFocused();
      await expect(input).toHaveValue(reject ? 'Lo' : '');
      await expect(input).toHaveAttribute('aria-expanded', 'true');
      await expect(root.getByTestId('changes')).toHaveText('[""]');
      await expect(root.getByTestId('submitted')).toHaveText('0');
      await page.keyboard.press('Enter');
      await expect(root.getByTestId('submitted')).toHaveText('1');
    });
  }

  test('holding Enter submits free text once and leaves suggestions unconfirmed', async ({ mount, page }) => {
    const root = await mount(autocomplete);
    const input = root.getByRole('combobox', { name: 'Arrival city' });
    await input.fill('Lo');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await holdKey(page, 'Enter');
    await expect(input).toHaveValue('Lo');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(root.getByTestId('submitted')).toHaveText('1');
    await page.keyboard.press('Enter');
    await expect(root.getByTestId('submitted')).toHaveText('2');
    await expect(root.getByTestId('changes')).toHaveText('["Lo"]');
  });

  test('leaves repeated IME keys alone, including the legacy 229 signal', async ({ mount }) => {
    const root = await mount(form);
    const input = root.getByLabel('Plain', { exact: true });

    const allowed = await input.evaluate((element) => [{ isComposing: true }, { keyCode: 229 }].map((ime) =>
      element.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter', repeat: true, cancelable: true, bubbles: true, ...ime,
      })),
    ));

    expect(allowed).toStrictEqual([true, true]);
  });

  test('multiline editing still inserts a newline on each repeat', async ({ mount, page }) => {
    const root = await mount('forms/components/DrTextarea/DrTextareaPlayground/DrTextareaPlayground', {
      mode: 'textarea',
      actions: 'none',
    });

    const textarea = root.getByRole('textbox');
    await textarea.fill('');
    await textarea.focus();
    await holdKey(page, 'Enter');
    await expect(textarea).toHaveValue('\n\n\n');
  });

  test('keeps repeated navigation in the suggestion list', async ({ mount, page }) => {
    const root = await mount(autocomplete);
    const input = root.getByRole('combobox', { name: 'Arrival city' });
    await input.fill('L');
    await holdKey(page, 'ArrowDown');
    await expect(page.getByRole('option', { name: /Lisbon/u }).locator('[data-active]')).toHaveAttribute('data-active', 'true');
    await expect(input).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('Lisbon');
    await expect(root.getByTestId('submitted')).toHaveText('0');
  });

  test('keeps arrow stepping, Backspace and Delete repeatable', async ({ mount, page }) => {
    const root = await mount(form);
    const number = root.getByLabel('Number', { exact: true });
    await number.fill('10');
    await holdKey(page, 'ArrowUp');
    await expect(number).toHaveValue('13');
    await holdKey(page, 'ArrowDown');
    await expect(number).toHaveValue('10');
    const plain = root.getByLabel('Plain', { exact: true });
    await plain.fill('abcdefg');
    await plain.press('End');
    await holdKey(page, 'Backspace');
    await expect(plain).toHaveValue('abcd');
    await plain.press('Home');
    await holdKey(page, 'Delete');
    await expect(plain).toHaveValue('d');
  });
});
