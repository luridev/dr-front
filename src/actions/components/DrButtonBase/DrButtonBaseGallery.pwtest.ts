import { expect, test } from '~/tests/playwright/fixtures';

const story = 'actions/components/DrButtonBase/DrButtonBaseGallery';

test.describe('DrButtonBase', () => {
  test('activates once by pointer and keyboard and exposes loading independently of disabled', async ({ mount }) => {
    const component = await mount(story);
    const action = component.getByRole('button', { name: /Small/u });
    const output = component.getByRole('status', { name: 'Clicks' });
    const disabled = component.getByRole('checkbox', { name: 'Disabled' });
    const loading = component.getByRole('checkbox', { name: 'Loading' });

    await action.click();
    await action.press('Enter');
    await action.press('Space');
    await expect(output).toHaveText('3 clicks');

    await loading.check();
    await expect(action).toBeDisabled();
    await expect(action).toHaveAttribute('aria-busy', 'true');
    await disabled.check();
    await loading.uncheck();
    await expect(action).toBeDisabled();
    await expect(action).not.toHaveAttribute('aria-busy');
    await disabled.uncheck();
    await expect(action).toBeEnabled();
  });

  test('owns toggle semantics and returns focus when details close', async ({ mount }) => {
    const component = await mount(story);
    const pin = component.getByRole('button', { name: 'Pin file' });
    const details = component.getByRole('button', { name: 'Details' });
    const done = component.getByRole('button', { name: 'Done' });

    await expect(pin).toHaveAttribute('aria-pressed', 'true');
    await pin.press('Space');
    await expect(pin).toHaveAttribute('aria-pressed', 'false');
    await expect(pin.getByRole('checkbox')).toHaveCount(0);

    await expect(details).toHaveAttribute('aria-expanded', 'false');
    await details.press('Enter');
    await expect(details).toHaveAttribute('aria-expanded', 'true');
    await expect(done).toBeVisible();
    const controls = await details.getAttribute('aria-controls');
    expect(await done.evaluate((button, id) => document.getElementById(id ?? '')?.contains(button), controls)).toBe(true);

    await done.press('Escape');
    await expect(details).toBeFocused();
    await expect(details).toHaveAttribute('aria-expanded', 'false');
    await expect(done).toBeHidden();
    await details.click();
    await done.click();
    await expect(details).toBeFocused();
  });
});
