import { buttonSizes } from '@/actions/components/DrButton/config.support';
import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator } from '@playwright/test';
import type { DrButtonContractProps } from '@/actions/components/DrButton/DrButtonContract/types.support';

const storyId = 'actions/components/DrButton/DrButtonContract/DrButtonContract';

function measureSize(target: Locator) {
  return target.evaluate((element) => {
    const { width, height } = element.getBoundingClientRect();

    return { width, height };
  });
}

test.describe('DrButtonContract', () => {
  test('named sizes align both actions and scale only automatic icons', async ({ mount }) => {
    const component = await mount(storyId, { size: 'medium' });
    const text = component.locator('#contract-button');
    const icon = component.locator('#contract-icon');
    const svg = icon.locator('svg');
    const normalButton = await measureSize(text);
    const normalIcon = await measureSize(icon);

    await component.update({ size: 'medium', loading: true, disabled: true });
    expect(await measureSize(text)).toStrictEqual(normalButton);
    expect(await measureSize(icon)).toStrictEqual(normalIcon);

    const iconSize = 13;
    let previousHeight = 0;
    let previousGlyphWidth = 0;

    for (const size of buttonSizes) {
      await component.update({ size });
      const target = await measureSize(icon);
      const glyph = await measureSize(svg);

      expect((await measureSize(text)).height).toBe(target.height);
      expect(target.height).toBeGreaterThan(previousHeight);
      expect(glyph.width).toBeGreaterThan(previousGlyphWidth);
      previousHeight = target.height;
      previousGlyphWidth = glyph.width;

      await component.update({ size, iconSize });
      expect(await measureSize(svg)).toStrictEqual({ width: iconSize, height: iconSize });
      expect(await measureSize(icon)).toStrictEqual(target);
    }
  });

  test('icon targets can grow, return to content sizing and accept a consumer class', async ({ mount, page }) => {
    const props = { size: 'small', iconSize: 12 } satisfies DrButtonContractProps;
    const component = await mount(storyId, props);
    const icon = component.locator('#contract-icon');
    const original = await measureSize(icon);

    await page.addStyleTag({ content: `
      .CompactAction { min-width: 22px; min-height: 22px; }
      .WideAction { min-width: 70px; }
    ` });

    await component.update({ ...props, iconClass: 'CompactAction' });
    expect(await measureSize(icon)).toStrictEqual({ width: 22, height: 22 });

    await component.update({ ...props, iconClass: 'WideAction' });
    expect(await measureSize(icon)).toStrictEqual({ width: 70, height: original.height });

    await component.update(props);
    expect(await measureSize(icon)).toStrictEqual(original);

    const oversized = Math.ceil(original.height * 2);
    await component.update({ ...props, iconSize: oversized });
    expect((await measureSize(icon)).height).toBeGreaterThanOrEqual(oversized);

    await component.update({ iconSize: props.iconSize });
    expect(await measureSize(icon)).toStrictEqual(await measureSize(icon.locator('svg')));
  });

  test('DrButton preserves the root class, explicit emits and native button props', async ({ mount }) => {
    const props: DrButtonContractProps = {};
    const component = await mount(storyId, props);
    const root = component.locator('.DrButtonRoot');
    const button = root.getByRole('button');

    await expect(root).toHaveClass(/DrButtonContract__incoming/);
    await expect(root).toHaveClass(/DrButtonContract__conditional/);
    await expect(button).not.toHaveClass(/DrButtonContract__/);
    await expect(button).toHaveAttribute('type', 'button');
    await expect(button).toHaveAttribute('id', 'contract-button');
    await expect(root).not.toHaveAttribute('id');
    await expect(button).not.toHaveAttribute('data-dr-focus-inset');

    for (const focusRing of ['outside', 'inside'] as const) {
      await component.update({ focusRing });
      await expect(root).not.toHaveAttribute('data-dr-focus-inset');

      await expect.poll(() => button.getAttribute('data-dr-focus-inset')).toBe(focusRing === 'inside' ? '' : null);

      for (const element of [root, button]) {
        for (const attribute of ['style', 'data-attrs-probe', 'aria-description', 'focusring', 'focus-ring']) {
          await expect(element).not.toHaveAttribute(attribute);
        }

        await element.dispatchEvent('mousedown');
      }
    }

    await root.dispatchEvent('click');
    await root.dispatchEvent('pointerdown');
    await expect(component.getByTestId('clicks')).toHaveText('0');
    await expect(component.getByTestId('pointerdowns')).toHaveText('0');
    await button.click();
    await expect(component.getByTestId('clicks')).toHaveText('1');
    await expect(component.getByTestId('pointerdowns')).toHaveText('1');
    await expect(component.getByTestId('unexpected-events')).toHaveText('0');

    await component.update({ incomingClass: 'UpdatedClass', conditionalClass: false });
    await expect(root).toHaveClass(/UpdatedClass/);
    await expect(root).not.toHaveClass(/DrButtonContract__/);
    await expect(button).not.toHaveClass(/UpdatedClass/);
    await component.update({ incomingClass: '', conditionalClass: false });
    await expect(root).not.toHaveClass(/UpdatedClass|DrButtonContract__/);
    await expect(root).toHaveClass(/DrButtonRoot/);

    await component.update({ disabled: true });
    await expect(button).toBeDisabled();
    await expect(button).not.toHaveAttribute('aria-busy');
    await component.update({ loading: true });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await component.update({});
    await expect(button).toBeEnabled();
    await expect(button).not.toHaveAttribute('aria-busy');
  });

  test('places native attributes on each button and updates shared ARIA states and descriptions', async ({ mount }) => {
    const props = {
      title: 'Action details',
      tabindex: -1,
      message: 'Validation message',
      aria: {
        ariaControls: 'action-result',
        ariaDescribedBy: 'action-hint',
        ariaExpanded: false,
        ariaPressed: 'mixed',
        ariaHasPopup: 'dialog',
        ariaInvalid: true,
      },
    } satisfies DrButtonContractProps;

    const component = await mount(storyId, props);
    const root = component.locator('.DrButtonRoot');
    const text = root.getByRole('button');
    const icon = component.getByRole('button', { name: 'Action details' });

    await expect(text).toHaveAccessibleName('Action');
    await expect(text).not.toHaveAttribute('aria-label');
    await expect(text).toHaveAccessibleDescription('External hint Validation message');
    await expect(text).toHaveAttribute('aria-invalid', 'true');
    await expect(icon).toHaveAccessibleDescription('External hint');
    await expect(icon).toHaveId('contract-icon');

    for (const attribute of ['id', 'title', 'tabindex']) {
      await expect(root).not.toHaveAttribute(attribute);
    }

    for (const button of [text, icon]) {
      await expect(button).toHaveAttribute('title', 'Action details');
      await expect(button).toHaveAttribute('tabindex', '-1');
      await expect(button).toHaveAttribute('aria-controls', 'action-result');
      await expect(button).toHaveAttribute('aria-pressed', 'mixed');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    }

    await component.update({
      ...props,
      aria: { ariaPressed: false, ariaExpanded: true, ariaHasPopup: false, ariaInvalid: false },
    });

    await expect(text).toHaveAccessibleDescription('Validation message');
    await expect(text).not.toHaveAttribute('aria-invalid');

    for (const button of [text, icon]) {
      await expect(button).toHaveAttribute('aria-pressed', 'false');
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(button).toHaveAttribute('aria-haspopup', 'false');
      await expect(button).not.toHaveAttribute('aria-controls');
    }

    await component.update({ title: props.title, aria: { ariaPressed: true } });

    for (const button of [text, icon]) {
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(button).not.toHaveAttribute('aria-expanded');
      await expect(button).not.toHaveAttribute('aria-haspopup');
      await expect(button).not.toHaveAttribute('aria-describedby');
    }

    await component.update({ title: props.title });
    await expect(text).not.toHaveAttribute('aria-pressed');
    await expect(icon).not.toHaveAttribute('aria-pressed');
  });

  test('uses the icon title or explicit label, honors focusRing and disables native activation', async ({ mount }) => {
    const component = await mount(storyId);
    const icon = component.locator('#contract-icon');

    await expect(icon).toHaveAccessibleName('Icon action');
    await expect(icon).toHaveAttribute('aria-label', 'Icon action');
    await expect(icon).not.toHaveAttribute('data-dr-focus-inset');
    await icon.click();
    await expect(component.getByTestId('clicks')).toHaveText('1');
    await expect(component.getByTestId('pointerdowns')).toHaveText('1');

    await component.update({ title: 'Close', aria: { ariaLabel: 'Close details' }, focusRing: 'inside' });
    await expect(icon).toHaveAccessibleName('Close details');
    await expect(icon).toHaveAttribute('title', 'Close');
    await expect(icon).toHaveAttribute('data-dr-focus-inset', '');

    await component.update({ title: 'Close', aria: { ariaLabel: '' }, disabled: true, focusRing: 'outside' });
    await expect(icon).toHaveAttribute('aria-label', '');
    await expect(icon).not.toHaveAttribute('data-dr-focus-inset');
    await expect(icon).toBeDisabled();
    await expect(icon).toHaveCSS('cursor', 'not-allowed');
  });
});
