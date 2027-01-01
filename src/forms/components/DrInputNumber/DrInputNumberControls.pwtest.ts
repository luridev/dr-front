import { readSelection, replaceInput, selectInputRange } from '@/forms/components/DrInput/DrInputMasking/playwright.support';
import { getInputLocaleProfile } from '@/forms/lib/getInputLocaleProfile/getInputLocaleProfile';
import { expect, test } from '~/tests/playwright/fixtures';

const group = getInputLocaleProfile('en-US').number.group;
const numberStoryId = 'forms/components/DrInputNumber/DrInputNumberGallery';

test.describe('DrInputNumberControls', () => {
  test('releasing outside the stepper preserves the draft and selection', async ({ mount, page }) => {
    const root = await mount(numberStoryId);
    const input = root.getByRole('spinbutton', { name: 'Optional', exact: true });
    const model = root.getByTestId('number-gallery-model');

    await selectInputRange(input, 2, 5);
    await root.getByRole('button', { name: 'Increase Optional' }).hover();
    await page.mouse.down();
    await expect(input).toBeFocused();
    await expect(model).toHaveAttribute('data-updates', '0');
    await input.hover();
    await page.mouse.up();
    await expect(model).toHaveAttribute('data-updates', '0');
    await expect(input).toBeFocused();
    expect(await readSelection(input)).toStrictEqual([2, 5]);
  });

  for (const interaction of ['mouse', 'touch'] as const) {
    test.describe(`number controls with ${interaction}`, () => {
      test.use({
        hasTouch: interaction === 'touch',
        isMobile: async ({ browserName }, use) => {
          await use(interaction === 'touch' && browserName !== 'firefox');
        },
        viewport: interaction === 'touch' ? { width: 360, height: 740 } : { width: 1280, height: 720 },
      });

      test('change an unfocused input without focus events or scrolling', async ({ mount, page }) => {
        const root = await mount(numberStoryId);
        const input = root.getByRole('spinbutton', { name: 'Optional', exact: true });
        const model = root.getByTestId('number-gallery-model');
        const localeSelect = root.getByRole('combobox', { name: 'Locale', exact: true });

        const focusEvents = await input.evaluateHandle((element) => {
          const events: Array<string> = [];

          for (const type of ['focus', 'blur']) {
            element.addEventListener(type, () => events.push(type));
          }

          return events;
        });

        await localeSelect.focus();
        await input.scrollIntoViewIfNeeded();
        const scroll = await page.evaluate(() => [window.scrollX, window.scrollY]);

        for (const [name, value] of [
          ['Increase Optional', '1234568'],
          ['Decrease Optional', '1234567'],
          ['Change sign of Optional', '-1234567'],
        ] satisfies Array<[name: string, value: string]>) {
          const button = root.getByRole('button', { name, exact: true });

          await expect(button).toHaveAttribute('tabindex', '-1');
          await expect(button).toHaveAttribute('aria-controls', await input.getAttribute('id') ?? '');
          await button[interaction === 'touch' ? 'tap' : 'click']();
          await expect(model).toHaveText(value);
          await expect(input).toHaveAttribute('aria-valuenow', value);
          expect(await input.evaluate((element) => document.activeElement === element)).toBe(false);
          await expect(localeSelect).toBeFocused();
          expect(await focusEvents.jsonValue()).toStrictEqual([]);
          expect(await page.evaluate(() => [window.scrollX, window.scrollY])).toStrictEqual(scroll);
        }

        await input.fill('');
        await localeSelect.focus();
        const signButton = root.getByRole('button', { name: 'Change sign of Optional', exact: true });

        for (const draft of ['-', '']) {
          await signButton[interaction === 'touch' ? 'tap' : 'click']();
          await expect(input).toHaveValue(draft);
          await expect(model).toHaveText('null');
          await expect(localeSelect).toBeFocused();
          expect(await focusEvents.jsonValue()).toStrictEqual(['focus', 'blur']);
        }
      });

      test('retain focus and caret behavior for buttons, arrows and subsequent editing', async ({ mount, page }) => {
        const root = await mount(numberStoryId);
        const input = root.getByRole('spinbutton', { name: 'Optional', exact: true });
        const model = root.getByTestId('number-gallery-model');

        const focusEvents = await input.evaluateHandle((element) => {
          const events: Array<string> = [];

          for (const type of ['focus', 'blur']) {
            element.addEventListener(type, () => events.push(type));
          }

          return events;
        });

        await input[interaction === 'touch' ? 'tap' : 'click']();
        await expect(input).toBeFocused();

        for (const [name, value] of [
          ['Increase Optional', '1234568'],
          ['Decrease Optional', '1234567'],
          ['Change sign of Optional', '-1234567'],
        ] satisfies Array<[name: string, value: string]>) {
          await selectInputRange(input, 2, 5);
          await root.getByRole('button', { name, exact: true })[interaction === 'touch' ? 'tap' : 'click']();
          await expect(model).toHaveText(value);
          expect(await input.evaluate((element) => document.activeElement === element)).toBe(true);
          const end = (await input.inputValue()).length;

          expect(await readSelection(input)).toStrictEqual([end, end]);
          expect(await focusEvents.jsonValue()).toStrictEqual(['focus']);
        }

        await page.keyboard.press('ArrowUp');
        await expect(model).toHaveText('-1234566');
        await page.keyboard.press('ArrowDown');
        await expect(model).toHaveText('-1234567');
        await expect(input).toBeFocused();
        await page.keyboard.type('8');
        await expect(input).toHaveValue(`-12${group}345${group}678`);
        await expect(model).toHaveText('-12345678');
        await selectInputRange(input, 1, 3);
        await page.keyboard.type('9');
        await expect(input).toHaveValue(`-9${group}345${group}678`);
        await expect(model).toHaveText('-9345678');
        expect(await focusEvents.jsonValue()).toStrictEqual(['focus']);

        await replaceInput(input, '-');
        await expect(input).toHaveValue('-');
        await selectInputRange(input, 0, 1);
        const increase = root.getByRole('button', { name: 'Increase Optional', exact: true });

        await expect(increase).toBeDisabled();

        if (interaction === 'touch') {
          // eslint-disable-next-line playwright/no-force-option -- Blur could enable this disabled button mid-tap.
          await increase.tap({ force: true });
        } else {
          // eslint-disable-next-line playwright/no-force-option -- Exercise the same disabled button with the mouse.
          await increase.click({ force: true });
        }

        await expect(input).toBeFocused();
        await expect(input).toHaveValue('-');
        await expect(model).toHaveText('null');
        await expect(increase).toBeDisabled();
        expect(await readSelection(input)).toStrictEqual([0, 1]);
        expect(await focusEvents.jsonValue()).toStrictEqual(['focus']);

        await root.getByRole('combobox', { name: 'Locale', exact: true }).focus();
        expect(await focusEvents.jsonValue()).toStrictEqual(['focus', 'blur']);
      });
    });
  }
});
