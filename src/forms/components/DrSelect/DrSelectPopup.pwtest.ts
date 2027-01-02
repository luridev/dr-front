import { expect, test } from '~/tests/playwright/fixtures';

const story = 'forms/components/DrSelect/DrSelectPopup';

test.describe('DrSelectPopup', () => {
  for (const destination of ['body', 'iframe']) {
    test(`desktop focus leaving for ${destination} closes the popup without restoring focus`, async ({ mount, page }) => {
      const root = await mount(story);
      const trigger = root.getByRole('combobox', { name: 'Choice' });
      const list = page.getByRole('listbox');
      const target = destination === 'body' ? page.locator('body') : page.frameLocator('iframe').getByRole('textbox');

      await trigger.press('Enter');
      await expect(list).toBeVisible();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-activedescendant', /.+/);

      if (destination === 'body') {
        await trigger.evaluate((element) => {
          element.blur();
        });
      } else {
        await page.evaluate(() => {
          const frame = document.createElement('iframe');
          frame.srcdoc = '<input aria-label="Outside">';
          frame.style.cssText = 'position:fixed;right:0;bottom:0';
          document.body.append(frame);
        });

        await target.click();

        // Firefox can enter the frame without focusing its input on the first click.
        if (!await target.evaluate((element) => element.matches(':focus'))) {
          await target.click();
        }
      }

      await expect(target).toBeFocused();
      await expect(list).toHaveCount(0);
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).not.toHaveAttribute('aria-controls');
      await expect(trigger).not.toHaveAttribute('aria-activedescendant');
      await expect(root.getByTestId('selection')).toHaveText('39');
    });
  }

  test('no selection, falsy values and single-item navigation preserve the field contract', async ({ mount, page }) => {
    const primitives = [false, 0, '', null];
    const root = await mount(story, { primitives, extraClass: 'custom-field' });
    const trigger = root.getByRole('combobox', { name: 'Value' });
    const list = page.getByRole('listbox');
    const options = list.getByRole('option');
    await expect(root.locator('.custom-field').getByRole('combobox')).toBeVisible();
    await expect(root.locator('[data-ignored]')).toHaveCount(0);
    await expect(trigger).toHaveText('Choose');
    await trigger.press('ArrowUp');
    await expect(options).toHaveText(['false', '0', '', 'null']);
    await expect(list.getByRole('option', { selected: true })).toHaveCount(0);
    await expect(trigger).toHaveAttribute('aria-activedescendant', await options.last().getAttribute('id') ?? '');
    await page.keyboard.press('Escape');
    await trigger.press('ArrowDown');

    for (const [index, item] of primitives.entries()) {
      await expect(trigger).toHaveAttribute('aria-activedescendant', await options.nth(index).getAttribute('id') ?? '');
      await page.keyboard.press('Enter');
      await expect(list).toHaveCount(0);
      await expect(trigger).toHaveText(String(item));
      await trigger.press('Space');
      await expect(options.nth(index)).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('ArrowDown');
    }

    await page.keyboard.press('Escape');
    await root.update({ primitives: [0] });
    await expect(root.locator('.custom-field')).toHaveCount(0);
    await expect(trigger).toHaveText('null');
    await trigger.press('ArrowUp');
    await expect(list.getByRole('option', { selected: true })).toHaveCount(0);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await expect(trigger).toHaveText('0');
    await expect(trigger).toBeFocused();
  });

  test('repeated values keep distinct navigable options and one accepted selection', async ({ mount, page }) => {
    const root = await mount(story, { primitives: [null, 0, null, 0] });
    const trigger = root.getByRole('combobox', { name: 'Value' });
    const list = page.getByRole('listbox');
    const options = list.getByRole('option');
    await trigger.press('Enter');
    await expect(options).toHaveText(['null', '0', 'null', '0']);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(trigger).toHaveAttribute('aria-activedescendant', await options.nth(2).getAttribute('id') ?? '');
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveText('null');
    await trigger.press('Enter');
    await root.update({ primitives: [0, null, 0, null] });
    await expect(options).toHaveText(['0', 'null', '0', 'null']);
    await expect(list.getByRole('option', { selected: true })).toHaveCount(1);
    await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Escape');
  });

  test('desktop virtual focus remains visible in forced colors while DOM focus stays on the trigger', async ({ mount, page }) => {
    await page.setViewportSize({ width: 900, height: 844 });
    await page.emulateMedia({ forcedColors: 'active' });
    const root = await mount(story);
    const trigger = root.getByRole('combobox', { name: 'Choice' });

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowDown');

    const list = page.getByRole('listbox');
    const active = list.getByRole('option', { name: 'Option 2', exact: true });

    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-activedescendant', await active.getAttribute('id') ?? '');
    await expect(active).toHaveCSS('outline-style', 'solid');
    await expect(list).toHaveCSS('outline-style', 'none');
    await expect(list.getByRole('option', { name: 'Option 1', exact: true })).toHaveCSS('outline-style', 'none');
  });

  test('pointer-origin navigation distinguishes the active option from the hovered selection', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const root = await mount(story);
    await root.getByRole('combobox', { name: 'Choice' }).click();
    const list = page.getByRole('listbox');
    await expect(list).toBeFocused();
    const selected = list.getByRole('option', { selected: true });
    await selected.hover();
    const activeBackground = await selected.evaluate((element) => getComputedStyle(element).backgroundColor);
    await page.keyboard.press('ArrowUp');
    const active = list.getByRole('option', { name: 'Option 39', exact: true });
    await expect(list).toHaveAttribute('aria-activedescendant', await active.getAttribute('id') ?? '');
    await expect(selected).toHaveText('Option 40');
    await expect(active).toHaveCSS('background-color', activeBackground);
    await expect(active).not.toHaveCSS('background-color', await selected.evaluate((element) => getComputedStyle(element).backgroundColor));

    expect(await active.evaluate((element) => {
      const style = getComputedStyle(element);

      return style.outlineStyle !== 'none' || style.boxShadow !== 'none';
    })).toBe(true);

    await page.emulateMedia({ forcedColors: 'active' });
    await expect(active).toHaveCSS('outline-style', 'solid');
  });

  test('the floating list fits the field and grows to a bounded width for long labels', async ({ mount, page }) => {
    await page.setViewportSize({ width: 960, height: 720 });
    const root = await mount(story, { primitives: ['A', 'B'] });
    const trigger = root.getByRole('combobox');
    const popup = page.locator('.DrSelect__popup');
    const list = page.getByRole('listbox');
    const fieldWidth = await trigger.evaluate((element) => element.getBoundingClientRect().width);
    const popupWidth = () => popup.evaluate((element) => element.getBoundingClientRect().width);

    await trigger.press('Enter');
    await expect(list).toBeVisible();
    await expect.poll(popupWidth).toBe(fieldWidth);
    await root.update({ primitives: ['A', 'W'.repeat(160)] });
    await expect.poll(popupWidth).toBeGreaterThan(fieldWidth);
    const expanded = await popupWidth();
    expect(await list.evaluate((element) => element.scrollWidth === element.clientWidth)).toBe(true);

    await page.keyboard.press('Escape');
    await expect(list).toHaveCount(0);
    await page.setViewportSize({ width: 1280, height: 720 });
    await trigger.press('Enter');
    await expect(list).toBeVisible();
    await expect.poll(popupWidth).toBe(expanded);
  });

  test('viewport placement and local scrolling preserve object selection through a clipped parent', async ({ mount, page }) => {
    await page.setViewportSize({ width: 900, height: 300 });
    const root = await mount(story);
    const frame = root.getByTestId('scroll-frame');
    const trigger = root.getByRole('combobox', { name: 'Choice' });

    await frame.evaluate((element) => {
      Object.assign(element.style, {
        position: 'fixed',
        bottom: '8px',
        right: '-40px',
        height: '100px',
        overflow: 'auto',
        transform: 'translateZ(0)',
      });

      const spacer = document.createElement('div');
      spacer.style.height = '400px';
      element.append(spacer);
    });

    await trigger.click();
    const list = page.getByRole('listbox');
    const shell = page.locator('.DrSelect__popup');
    await expect(list).toBeVisible();
    await expect(root.getByRole('listbox')).toHaveCount(0);
    const popup = await shell.boundingBox();
    const anchor = await trigger.boundingBox();
    expect(popup).not.toBeNull();
    expect(anchor).not.toBeNull();
    expect((popup?.y ?? Infinity) + (popup?.height ?? 0)).toBeLessThan(anchor?.y ?? 0);
    await expect(shell).toBeInViewport({ ratio: 1 });
    expect(await shell.evaluate((element) => element.scrollHeight === element.clientHeight)).toBe(true);
    expect(await list.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
    await expect(list.getByRole('option').last()).toBeInViewport({ ratio: 1 });
    const scroll = await frame.evaluate((element) => [element.scrollTop, scrollY]);

    for (const [key, name] of [['Home', 'Option 1'], ['ArrowDown', 'Option 2'], ['End', 'Option 40']] satisfies Array<[key: string, name: string]>) {
      await trigger.press(key);
      await expect(list.getByRole('option', { name, exact: true })).toBeInViewport({ ratio: 1 });
    }

    expect(await frame.evaluate((element) => [element.scrollTop, scrollY])).toEqual(scroll);
    await trigger.press('Home');
    await trigger.press('ArrowDown');
    await list.getByRole('option', { name: 'Option 2', exact: true }).click();
    await expect(root.getByTestId('selection')).toHaveText('1');
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(list.getByRole('option', { name: 'Option 2', exact: true })).toHaveAttribute('aria-selected', 'true');

    const hiddenScroll = await frame.evaluate((element) => {
      element.scrollTop = element.scrollHeight;

      return [element.scrollTop, scrollY];
    });

    await expect(list).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).not.toHaveAttribute('aria-activedescendant');
    expect(await frame.evaluate((element) => [element.scrollTop, scrollY])).toEqual(hiddenScroll);
  });

  test('mobile list keeps keyboard navigation visible when an open dialog becomes shorter', async ({ mount, page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const root = await mount(story);
    const trigger = root.getByRole('combobox', { name: 'Choice' });
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Choice', exact: true });
    const list = dialog.getByRole('listbox');
    await expect(list).toBeFocused();

    async function expectActiveVisible(name: string) {
      const active = list.getByRole('option', { name, exact: true });
      await expect(list).toHaveAttribute('aria-activedescendant', await active.getAttribute('id') ?? '');

      await expect.poll(() => active.evaluate((option) => {
        const listbox = option.closest<HTMLElement>('[role="listbox"]');
        const body = option.closest<HTMLElement>('.DrDialogSurface__body');

        if (listbox == null || body == null) {
          return null;
        }

        const rect = option.getBoundingClientRect();
        const listRect = listbox.getBoundingClientRect();
        const bodyRect = body.getBoundingClientRect();
        const listTop = listRect.top + listbox.clientTop;
        const bodyTop = bodyRect.top + body.clientTop;
        const listLeft = listRect.left + listbox.clientLeft;
        const bodyLeft = bodyRect.left + body.clientLeft;
        const tolerance = 1;

        return {
          activeVisible: rect.height > 0 && rect.width > 0 &&
            rect.top >= Math.max(listTop, bodyTop) - tolerance &&
            rect.bottom <= Math.min(listTop + listbox.clientHeight, bodyTop + body.clientHeight) + tolerance &&
            rect.left >= Math.max(listLeft, bodyLeft) - tolerance &&
            rect.right <= Math.min(listLeft + listbox.clientWidth, bodyLeft + body.clientWidth) + tolerance,
          listFitsBody: listRect.top >= bodyTop - tolerance &&
            listRect.bottom <= bodyTop + body.clientHeight + tolerance,
          listScrollable: listbox.scrollHeight > listbox.clientHeight,
          bodyScrollable: body.scrollHeight > body.clientHeight + tolerance,
        };
      })).toEqual({ activeVisible: true, listFitsBody: true, listScrollable: true, bodyScrollable: false });
    }

    await list.press('End');
    await expectActiveVisible('Option 40');
    await page.setViewportSize({ width: 390, height: 320 });
    await expectActiveVisible('Option 40');

    for (const [key, name] of [['Home', 'Option 1'], ['End', 'Option 40']] satisfies Array<[key: string, name: string]>) {
      await list.press(key);
      await expectActiveVisible(name);
    }

    await expect(dialog.getByRole('heading', { name: 'Choice', exact: true })).toBeInViewport({ ratio: 1 });
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeInViewport({ ratio: 1 });
    await list.press('ArrowUp');
    await expectActiveVisible('Option 39');
    await list.press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(root.getByTestId('selection')).toHaveText('38');
    await expect(trigger).toBeFocused();
  });

  for (const theme of ['light', 'dark']) {
    test(`mobile keyboard focus follows the active option independently of selection in ${theme} theme`, async ({ mount, page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const root = await mount(story);

      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value;
      }, theme);

      const trigger = root.getByRole('combobox', { name: 'Choice' });
      await trigger.press('Enter');
      const list = page.getByRole('listbox');
      const selected = list.getByRole('option', { selected: true });
      await expect(list).toBeFocused();
      await expect(list).toHaveCSS('border-top-width', '0px');
      await expect(list).toHaveCSS('border-radius', '0px');
      await expect(list).toHaveCSS('box-shadow', 'none');
      await expect(list).toHaveCSS('outline-style', 'none');
      await expect(selected).toHaveCSS('outline-style', 'solid');
      const selectedId = await selected.getAttribute('id');

      for (const [key, name] of [['ArrowUp', 'Option 39'], ['Home', 'Option 1'], ['ArrowDown', 'Option 2'], ['End', 'Option 40']] satisfies Array<[key: string, name: string]>) {
        await list.press(key);
        const active = list.getByRole('option', { name, exact: true });
        await expect(list).toHaveAttribute('aria-activedescendant', await active.getAttribute('id') ?? '');
        await expect(active).toHaveCSS('outline-style', 'solid');
        await expect(active).toBeInViewport({ ratio: 1 });
        await expect(selected).toHaveAttribute('id', selectedId ?? '');

        const indicator = await active.evaluate((element) => {
          const style = getComputedStyle(element);

          return { width: parseFloat(style.outlineWidth), offset: parseFloat(style.outlineOffset) };
        });

        expect(indicator.width).toBeGreaterThan(0);
        expect(indicator.offset).toBeLessThanOrEqual(-indicator.width);

        await expect(selected).toHaveCSS('outline-style', name === 'Option 40' ? 'solid' : 'none');
      }

      await page.emulateMedia({ forcedColors: 'active' });
      await expect(list).toHaveCSS('outline-style', 'none');
      await expect(selected).toHaveCSS('outline-style', 'solid');

      expect(await selected.evaluate((element) => {
        const style = getComputedStyle(element);

        return style.outlineColor !== style.backgroundColor;
      })).toBe(true);

      // The last option can fit the scrollport but still be clipped by the rounded dialog.
      expect(await selected.evaluate((row) => {
        const { left, right, bottom } = row.getBoundingClientRect();
        const inset = parseFloat(getComputedStyle(row).outlineWidth);

        return [left + inset, right - inset].every((x) => row.contains(document.elementFromPoint(x, bottom - inset)));
      })).toBe(true);

      await list.press('Home');
      await list.press('Enter');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(root.getByTestId('selection')).toHaveText('0');
      await expect(trigger).toBeFocused();
    });
  }

  for (const action of ['click', 'tap'] as const) {
    test.describe(`desktop ${action}`, () => {
      test.use({ hasTouch: action === 'tap' });

      test('a second activation of the open Select closes it and keeps focus', async ({ mount, page }) => {
        const root = await mount(story);
        const trigger = root.getByRole('combobox', { name: 'Choice' });
        const list = page.getByRole('listbox');

        await trigger[action]();
        await expect(list).toBeVisible();
        await expect(trigger).toBeFocused();
        await trigger[action]();
        await expect(list).toHaveCount(0);
        await expect(trigger).toHaveAttribute('aria-expanded', 'false');
        await expect(trigger).toBeFocused();
        await expect(root.getByTestId('selection')).toHaveText('39');
      });
    });
  }

  for (const [mode, width, action] of [
    ['desktop touch', 900, 'tap'],
    ['mobile touch', 390, 'tap'],
    ['mobile mouse', 390, 'click'],
  ] as const) {
    test.describe(mode, () => {
      test.use({ hasTouch: action === 'tap' });

      test('selects an option without transferring DOM focus or showing a keyboard outline', async ({ mount, page }) => {
        await page.setViewportSize({ width, height: 844 });
        const root = await mount(story);
        const trigger = root.getByRole('combobox', { name: 'Choice' });
        const list = page.getByRole('listbox');

        const optionFocus = await page.evaluateHandle(() => {
          const state = { occurred: false };

          document.addEventListener('focusin', (event) => {
            if (event.target instanceof Element && event.target.closest('[role="option"]') != null) {
              state.occurred = true;
            }
          });

          return state;
        });

        await trigger[action]();
        await expect(width === 390 ? list : trigger).toBeFocused();
        await expect(list.getByRole('option', { selected: true })).toHaveCSS('outline-style', 'none');
        await list.getByRole('option', { name: 'Option 39', exact: true })[action]();
        await expect(root.getByTestId('selection')).toHaveText('38');
        await expect(width === 390 ? page.getByRole('dialog') : list).toHaveCount(0);
        await expect(trigger).toBeFocused();
        expect(await optionFocus.evaluate((state) => state.occurred)).toBe(false);
        await optionFocus.dispose();
      });
    });
  }

  for (const [key, name] of [['Tab', 'After select'], ['Shift+Tab', 'Before select']] as const) {
    for (const opening of ['keyboard', 'pointer']) {
      test(`${key} with a teleported popup follows the trigger (${opening})`, async ({ mount, page }) => {
        const closedRoot = await mount(story);
        const closedTrigger = closedRoot.getByRole('combobox');

        if (opening === 'pointer') {
          await closedTrigger.click();
          await page.keyboard.press('Escape');
        } else {
          await closedTrigger.focus();
        }

        await expect(page.getByRole('listbox')).toHaveCount(0);
        await page.keyboard.press(key);
        const nativeTarget = await page.evaluate(() => document.activeElement?.textContent.trim());

        await page.goto('about:blank');
        const root = await mount(story);
        const trigger = root.getByRole('combobox');

        if (opening === 'pointer') {
          await trigger.click();
        } else {
          await trigger.press('Enter');
        }

        await expect(trigger).toBeFocused();
        await expect(page.getByRole('listbox')).toBeVisible();
        await page.keyboard.press('Home');
        await page.keyboard.press(key);
        await expect(page.getByRole('listbox')).toHaveCount(0);
        expect(await page.evaluate(() => document.activeElement?.textContent.trim())).toBe(nativeTarget);

        await expect.poll(() => root.getByRole('button', { name, exact: true })
          .evaluate((element) => element === document.activeElement))
          .toBe(opening === 'keyboard' || nativeTarget === name);

        await expect(root.getByTestId('selection')).toHaveText('39');
      });
    }
  }

  test('disabling or unmounting an open Select removes the popup without taking outside focus', async ({ mount, page }) => {
    const root = await mount(story);
    const trigger = root.getByRole('combobox');
    const list = page.getByRole('listbox');
    const listInDom = page.getByRole('listbox', { includeHidden: true });
    const popup = page.locator('.DrSelect__popup');
    await trigger.click();
    await expect(list).toBeVisible();
    await expect(popup).toBeVisible();
    await root.update({ disabled: true });
    await expect(trigger).toBeDisabled();
    await expect(listInDom).toHaveCount(0);
    await expect(popup).toHaveCount(0);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).not.toHaveAttribute('aria-controls');
    await root.update({ disabled: false });
    await trigger.click();
    const outside = root.getByRole('button', { name: 'After select' });
    await outside.focus();
    await expect(list).toHaveCount(0);
    await expect(outside).toBeFocused();
    await trigger.click();
    await expect(list).toBeVisible();
    await root.unmount();
    await expect(listInDom).toHaveCount(0);
    await expect(popup).toHaveCount(0);
    await root.update();
    await trigger.press('Enter');
    await expect(list).toBeVisible();
    await expect(trigger).toBeFocused();
  });

  for (const [key, props] of [
    ['Tab', { before: true, after: false }],
    ['Shift+Tab', { before: false, after: true }],
  ] as const) {
    for (const opening of ['keyboard', 'pointer']) {
      test(`popup ${key} at the document boundary follows native navigation (${opening})`, async ({
        mount, page, context,
      }) => {
        // Firefox can retain focus history across navigations. Use a fresh page for each measurement.
        const baseline = await context.newPage();
        const closedRoot = await mount(story, props, baseline);
        const closedTrigger = closedRoot.getByRole('combobox');

        if (opening === 'pointer') {
          await closedTrigger.click();
          await baseline.keyboard.press('Escape');
        } else {
          await closedTrigger.focus();
        }

        await expect(closedTrigger).toBeFocused();
        await expect(baseline.getByRole('listbox')).toHaveCount(0);
        await baseline.keyboard.press(key);

        const nativeTarget = await baseline.evaluate(() => document.activeElement === document.body
          ? 'body'
          : document.activeElement?.textContent.trim());

        expect(await baseline.pageErrors()).toStrictEqual([]);
        await baseline.close();

        const root = await mount(story, props);
        const trigger = root.getByRole('combobox');

        if (opening === 'pointer') {
          await trigger.click();
        } else {
          await trigger.press('Enter');
        }

        await expect(trigger).toBeFocused();
        await expect(page.getByRole('listbox')).toBeVisible();
        await page.keyboard.press(key);
        await expect(page.getByRole('listbox')).toHaveCount(0);

        const popupTarget = await page.evaluate(() => document.activeElement === document.body
          ? 'body'
          : document.activeElement?.textContent.trim());

        expect(popupTarget).toBe(nativeTarget);
        await expect(root.getByTestId('selection')).toHaveText('39');
      });
    }
  }
});
