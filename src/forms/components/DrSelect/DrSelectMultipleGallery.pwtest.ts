import { expect, test } from '~/tests/playwright/fixtures';

const story = 'forms/components/DrSelect/DrSelectMultipleGallery';

test.describe('DrSelect multiple', () => {
  for (const zoom of [0.75, 1, 1.25]) {
    test(`prefix search reveals a distant time zone before selection at zoom ${zoom}`, async ({ mount, page }) => {
      const root = await mount(story);
      const list = page.getByRole('listbox', { name: 'Time zones' });
      const match = list.getByRole('option', { name: /^e/i }).first();

      await page.addStyleTag({ content: `html { zoom: ${zoom}; }` });
      await root.getByRole('button', { name: 'Time zones', exact: true }).press('Enter');
      await expect(list).toBeFocused();
      await page.keyboard.press('Home');
      await page.keyboard.press('e');
      await expect(list).toHaveAttribute('aria-activedescendant', await match.getAttribute('id') ?? '');

      const viewport = await list.boundingBox();
      const option = await match.boundingBox();

      if (viewport == null || option == null) {
        throw new Error('Expected both the list and the active option to have bounds.');
      }

      expect(option.y).toBeGreaterThanOrEqual(viewport.y);
      expect(option.y + option.height).toBeLessThanOrEqual(viewport.y + viewport.height);
      await page.keyboard.press('Enter');
      await expect(match).toHaveAttribute('aria-selected', 'true');
    });
  }

  for (const width of [1080, 390]) {
    test(`the list owns focus and accepts each change immediately at ${width}px`, async ({ mount, page }) => {
      await page.setViewportSize({ width, height: 800 });
      const root = await mount(story);
      const trigger = root.getByRole('button', { name: 'Topics', exact: true });
      const list = page.getByRole('listbox', { name: 'Topics' });
      const mobile = width === 390;

      await expect(trigger).toHaveAccessibleDescription('Accessibility, Content');
      await trigger.press('Enter');
      await expect(list).toBeFocused();
      await expect(list).toHaveAttribute('aria-multiselectable', 'true');
      const target = mobile ? page.getByRole('dialog') : list;
      const button = root.getByRole('button', { name: 'Topics', exact: true, includeHidden: true });

      await expect(button).toHaveAttribute('aria-haspopup', mobile ? 'dialog' : 'listbox');
      await expect(button).toHaveAttribute('aria-controls', await target.getAttribute('id') ?? '');
      await expect(button).not.toHaveAttribute('aria-activedescendant');
      await page.keyboard.press('End');
      const last = list.getByRole('option').last();
      const lastId = await last.getAttribute('id') ?? '';
      await page.keyboard.press('Space');
      await expect(last).toHaveAttribute('aria-selected', 'true');
      await expect(list).toHaveAttribute('aria-activedescendant', lastId);
      await page.keyboard.press('Enter');
      await expect(last).toHaveAttribute('aria-selected', 'false');
      await expect(list).toHaveAttribute('aria-activedescendant', lastId);
      await list.getByRole('option').first().click();
      await expect(list).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveText('Content');
      await expect(trigger).not.toHaveAttribute('aria-controls');
      await trigger.press('Space');
      await expect(list).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(list.getByRole('option', { selected: true })).toHaveCount(0);

      const done = page.getByRole('button', { name: 'Done' });
      await expect(done).toHaveCount(mobile ? 1 : 0);

      if (mobile) {
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
      } else {
        await page.keyboard.press('Escape');
      }

      await expect(list).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveText('Choose topics');
    });
  }

  test('keys resolve current availability for both clearing and max', async ({ mount, page }) => {
    const root = await mount(story);
    const trigger = root.getByRole('button', { name: 'Participants', exact: true });
    const clear = root.getByRole('button', { name: 'Clear Participants' });
    const list = page.getByRole('listbox');
    await expect(clear).toBeVisible();
    await expect(trigger.getByRole('button')).toHaveCount(0);
    await root.getByRole('button', { name: 'Set limit to 2' }).click();
    await trigger.click();
    await expect(list.getByRole('option', { disabled: false })).toHaveText(['Sam Reed']);
    await page.keyboard.press('Enter');
    await expect(list.getByRole('option', { selected: true })).toHaveCount(1);
    await expect(list.getByRole('option', { name: 'Alex Chen' })).toBeEnabled();
    await page.keyboard.press('Escape');
    await expect(clear).toHaveCount(0);
    await root.getByRole('button', { name: 'Reset team' }).click();
    await root.getByRole('button', { name: 'Reload people' }).click();
    await expect(trigger).toContainText('Sam Reed (away)');
    await expect(clear).toHaveCount(0);
    await root.getByRole('button', { name: 'Reload people' }).click();
    await trigger.focus();
    await page.keyboard.press('Tab');
    await expect(clear).toBeFocused();
    await clear.press('Space');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveText('Maya Patel (owner)');
    await expect(clear).toHaveCount(0);
  });

  test('single keeps a keyed value with a custom trigger and allows keyboard clearing', async ({ mount, page }) => {
    const root = await mount(story);
    const trigger = root.getByRole('combobox', { name: 'Contact' });
    await root.getByRole('button', { name: 'Reload people' }).click();
    await expect(trigger).toHaveText('Alex Chen');
    await trigger.press('Enter');
    const active = page.getByRole('option', { selected: true });
    await expect(active).toHaveText('Alex Chen · Design');
    await expect(trigger).toHaveAttribute('aria-activedescendant', await active.getAttribute('id') ?? '');
    await page.keyboard.press('ArrowDown');

    await expect(trigger).toHaveAttribute('aria-activedescendant',
      await page.getByRole('option', { name: /Noah/ }).getAttribute('id') ?? '');

    await page.keyboard.press('Enter');
    await expect(trigger).toHaveText('Noah Kim');
    await page.keyboard.press('Tab');
    const clear = root.getByRole('button', { name: 'Clear Contact' });
    await expect(clear).toBeFocused();
    await clear.press('Enter');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveText('Choose a contact');
  });
});
