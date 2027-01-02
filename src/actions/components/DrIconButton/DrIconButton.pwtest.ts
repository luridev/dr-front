import { expect, test } from '~/tests/playwright/fixtures';

const eventsStory = 'actions/components/DrIconButton/DrIconButtonEvents/DrIconButtonEvents';
const galleryStory = 'actions/components/DrIconButton/DrIconButtonGallery';

test.describe('DrIconButton', () => {
  test('forwards each cancelable event once with the exposed button as currentTarget', async ({ mount }) => {
    const component = await mount(eventsStory);
    const trigger = component.getByRole('button', { name: 'Settings' });

    const canceled = await trigger.evaluate((element) => {
      const events = [
        new PointerEvent('pointerdown', { cancelable: true }),
        new MouseEvent('click', { cancelable: true }),
        new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true }),
      ];

      return events.map((event) => !element.dispatchEvent(event));
    });

    expect(canceled).toStrictEqual([true, true, true]);
    await expect(component.getByRole('status')).toHaveText('pointerdown click keydown');
  });

  test('focus with preventScroll leaves the document at its current position', async ({ mount, page }) => {
    const component = await mount(eventsStory);
    const trigger = component.getByRole('button', { name: 'Settings' });
    const opener = component.getByRole('button', { name: 'Focus trigger' });

    await page.addStyleTag({ content: '#icon-trigger { position: absolute; top: 150vh; }' });
    await expect(trigger).not.toBeInViewport();
    const scroll = await page.evaluate(() => window.scrollY);

    // Playwright's press() focuses the opener first, which can queue a separate scroll in WebKit.
    await opener.evaluate((button: HTMLButtonElement) => {
      button.click();
    });

    await expect(trigger).toBeFocused();
    await expect(trigger).not.toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  });

  test('a canceled Space does not activate the trigger', async ({ mount, page }) => {
    const component = await mount(eventsStory);
    const trigger = component.getByRole('button', { name: 'Settings' });
    const opener = component.getByRole('button', { name: 'Focus trigger' });
    const events = component.getByRole('status');

    await opener.press('Enter');
    await expect(trigger).toBeFocused();
    await expect(events).toHaveText('focus');

    await page.keyboard.press('Space');
    await opener.focus();
    await expect(events).toHaveText('focus keydown blur');
  });

  test('settings and pin actions update ARIA and restore focus on close', async ({ mount, page }) => {
    const component = await mount(galleryStory);
    const pin = component.getByRole('button', { name: 'Pin note' });
    const trigger = component.getByRole('button', { name: 'Reading settings' });
    const settings = component.getByRole('group', { name: 'Reading settings' });
    const largerText = component.getByRole('button', { name: 'Larger text' });

    await expect(pin).toHaveAttribute('aria-pressed', 'false');
    await pin.press('Space');
    await expect(pin).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Tab');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await page.keyboard.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(settings).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-controls', /.+/u);
    await expect(settings).toHaveId(await trigger.getAttribute('aria-controls') ?? '');
    await page.keyboard.press('Tab');
    await expect(largerText).toBeFocused();
    await page.keyboard.press('Space');
    await page.keyboard.press('Escape');
    await expect(settings).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await trigger.click();
    await expect(largerText).toHaveAttribute('aria-pressed', 'true');
    await component.getByRole('button', { name: 'Done' }).click();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
