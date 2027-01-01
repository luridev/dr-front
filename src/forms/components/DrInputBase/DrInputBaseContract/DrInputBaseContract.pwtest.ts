import { readSelection, selectInputRange } from '@/forms/components/DrInput/DrInputMasking/playwright.support';
import { expect, test } from '~/tests/playwright/fixtures';

const story = 'forms/components/DrInputBase/DrInputBaseContract/DrInputBaseContract';

test.describe('DrInputBase', () => {
  test.describe('touch', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

    test('a tap clears once without transient focus changes', async ({ mount }) => {
      const root = await mount(story);
      const input = root.getByRole('textbox', { name: 'Location' });
      const clear = root.getByRole('button', { name: 'Clear field', exact: true });

      await input.focus();
      await clear.tap();
      await expect(input).toHaveValue('');
      await expect(input).toBeFocused();
      await expect(clear).toHaveCount(0);
      await expect(root.getByTestId('attempts')).toHaveText('[""]');
      await expect(root.getByTestId('events')).toHaveText('focus');
    });
  });

  test('only the input delivers the original events and the consumer can cancel them', async ({ mount }) => {
    const root = await mount(story);
    const input = root.getByRole('textbox', { name: 'Location' });
    const events = root.getByTestId('events');
    const attempts = root.getByTestId('attempts');

    await input.click();
    await expect(events).toHaveText('pointerdown focus click');
    await input.press('x');
    await expect(input).toHaveValue('City');
    await expect(attempts).toHaveText('[]');

    const canceled = await input.evaluate((element) =>
      !element.dispatchEvent(new WheelEvent('wheel', { cancelable: true })),
    );

    expect(canceled).toBe(true);

    await input.evaluate((element: HTMLInputElement) => {
      element.dispatchEvent(new CompositionEvent('compositionstart'));
      element.value = '東';
      element.dispatchEvent(new InputEvent('input', { data: '東', isComposing: true }));
    });

    await expect(attempts).toHaveText('["東"]');

    await input.evaluate((element: HTMLInputElement) => {
      element.value = '東京';
      element.dispatchEvent(new CompositionEvent('compositionend', { data: '東京' }));
      element.dispatchEvent(new InputEvent('input', { data: '東京' }));
    });

    await expect(attempts).toHaveText('["東","東京"]');
    await root.getByRole('button', { name: 'End' }).focus();
    await expect(events).toHaveText('pointerdown focus click keydown wheel compositionstart input compositionend input blur');
  });

  test('rejected edits and clears follow the parent without a prop change', async ({ mount }) => {
    const root = await mount(story, { reject: true });
    const input = root.getByRole('textbox', { name: 'Location' });
    const mirror = root.getByRole('textbox', { name: 'Mirror' });
    const attempts = root.getByTestId('attempts');

    await input.fill('Oslo');
    await expect(input).toHaveValue('City');
    await mirror.fill('Kyoto');
    await expect(mirror).toHaveValue('City');
    const clear = root.getByRole('button', { name: 'Clear field', exact: true });

    await clear.click();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('City');
    await expect(attempts).toHaveText('["Oslo","Kyoto",""]');

    await root.update({});
    await input.fill('Oslo');
    await expect(mirror).toHaveValue('Oslo');
    await clear.press('Enter');
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('');
    await expect(mirror).toHaveValue('');
    await expect(attempts).toHaveText('["Oslo","Kyoto","","Oslo",""]');
  });

  test('rejected spaces are rolled back before the next keystroke without losing focus', async ({ mount }) => {
    const root = await mount(story, { reject: true });

    for (const name of ['Location', 'Mirror']) {
      const input = root.getByRole('textbox', { name });

      await input.press('End');
      await input.press('Space');
      await expect(input).toHaveValue('City');
      await input.press('y');
      await expect(input).toHaveValue('City');
      await expect(input).toBeFocused();
    }

    await expect(root.getByTestId('attempts')).toHaveText('["City ","Cityy","City ","Cityy"]');
  });

  for (const name of ['Location', 'Mirror']) {
    test(`${name} replaces the selection once and keeps the caret after the inserted text`, async ({ mount, page }) => {
      const root = await mount(story);
      const input = root.getByRole('textbox', { name });

      await selectInputRange(input, 1, 3);
      await page.keyboard.insertText('東京');
      await expect(root.getByTestId('attempts')).toHaveText('["C東京y"]');
      await expect(input).toHaveValue('C東京y');
      expect(await readSelection(input)).toStrictEqual([3, 3]);
    });

    test(`${name} blur sees the final keystroke when the parent immediately moves focus`, async ({ mount }) => {
      const root = await mount(story, { autoAdvance: true });
      const input = root.getByRole('textbox', { name });

      await input.fill('');
      await input.pressSequentially('1234');
      await expect(root.getByRole('button', { name: 'End' })).toBeFocused();
      await expect(root.getByTestId('blur-value')).toHaveText('1234');
      await expect(input).toHaveValue('1234');
    });
  }

  test('a render between compositionend and input preserves the commit even when the parent rejects it', async ({ mount }) => {
    const root = await mount(story, { reject: true });
    const input = root.getByRole('textbox', { name: 'Location' });

    await input.focus();

    await input.evaluate(async (element: HTMLInputElement) => {
      element.dispatchEvent(new CompositionEvent('compositionstart'));
      element.value = 'City東';
      element.dispatchEvent(new InputEvent('input', { data: '東', isComposing: true }));
      await Promise.resolve();
      element.value = 'City東京';
      element.dispatchEvent(new CompositionEvent('compositionend', { data: '東京' }));
      // Firefox can flush Vue's pending updates before delivering the final input.
      await Promise.resolve();
      element.dispatchEvent(new InputEvent('input', { data: '東京' }));
    });

    await expect(root.getByTestId('attempts')).toHaveText('["City東","City東京"]');
    await expect(root.getByTestId('events')).toHaveText('focus compositionstart input compositionend input');
    await expect(input).toHaveValue('City');
    await expect(input).toBeFocused();
  });

  test('a rejected composition stays editable until compositionend even without another input', async ({ mount }) => {
    const root = await mount(story, { reject: true });
    const input = root.getByRole('textbox', { name: 'Location' });

    await input.focus();

    await input.evaluate((element: HTMLInputElement) => {
      element.dispatchEvent(new CompositionEvent('compositionstart'));
      element.value = 'City東';
      element.dispatchEvent(new InputEvent('input', { data: '東', isComposing: true }));
    });

    await root.update({ reject: true, inputClass: 'Updated' });
    await expect(input).toHaveValue('City東');
    await expect(root.getByRole('textbox', { name: 'Mirror' })).toHaveValue('City');

    await input.evaluate((element) => element.dispatchEvent(new CompositionEvent('compositionend', { data: '東' })));
    await expect(input).toHaveValue('City');
    await expect(root.getByTestId('attempts')).toHaveText('["City東"]');
  });

  test('slots, clear action, native props and classes follow updates on the same editor', async ({ mount }) => {
    const root = await mount(story, { inputClass: 'Original' });
    const input = root.getByRole('textbox', { name: 'Location' });
    const end = root.getByRole('button', { name: 'End' });
    const clear = root.getByRole('button', { name: 'Clear field', exact: true });
    const generated = await input.getAttribute('id');

    expect(generated).toMatch(/.+/);
    await expect(end).toHaveAttribute('aria-controls', generated ?? '');
    await expect(clear).toHaveAttribute('aria-controls', generated ?? '');
    await expect(root.locator('.DrInput__layout.Original')).toHaveCount(1);
    await expect(root.locator('.DrControl.Original')).toHaveCount(1);
    await expect(root.locator('[data-ignored], [role="switch"], [aria-expanded], [style*="color: red"]')).toHaveCount(0);

    await selectInputRange(input, 1, 3);
    await root.update({ inputClass: 'Updated', inputId: 'city', readonly: true });
    await expect(input).toBeFocused();
    await expect(input).not.toBeEditable();
    expect(await readSelection(input)).toStrictEqual([1, 3]);
    await expect(input).toHaveId('city');
    await expect(end).toHaveAttribute('aria-controls', 'city');
    await expect(clear).toHaveCount(0);
    await expect(root.locator('.Original')).toHaveCount(0);
    await expect(root.locator('.DrInput__layout.Updated, .DrControl.Updated')).toHaveCount(2);

    await root.update({ disabled: true });
    await expect(root.locator('.Updated')).toHaveCount(0);
    await expect(input).toBeDisabled();
    await expect(clear).toHaveCount(0);

    await root.update({ type: 'email' });
    await expect(input).toHaveAttribute('type', 'email');
    await expect(clear).toHaveAttribute('aria-controls', generated ?? '');
    await end.click();
    await expect(input).toBeFocused();
    expect(await readSelection(input)).toStrictEqual([null, null]);
  });

  test('dynamic combobox attributes stay on the input and validation stays with the field', async ({ mount }) => {
    const root = await mount(story, { message: 'Required' });
    const mirror = root.getByRole('textbox', { name: 'Mirror' });
    const input = root.getByRole('textbox', { name: 'Location' });
    const combo = root.getByRole('combobox', { name: 'Destination' });

    await expect(mirror).toHaveAccessibleDescription('Required');
    await expect(mirror).toHaveAttribute('aria-invalid', 'true');
    await selectInputRange(input, 1, 3);

    const aria = {
      role: 'combobox',
      ariaLabelledBy: 'location-name',
      ariaDescribedBy: 'location-hint',
      ariaAutocomplete: 'list',
      ariaHasPopup: 'listbox',
      ariaExpanded: false,
      ariaInvalid: false,
    };

    await root.update({ aria, mirrorAria: { ariaInvalid: false } });
    await expect(combo).toHaveAccessibleDescription('Enter a city');
    await expect(combo).toHaveAttribute('aria-expanded', 'false');
    await expect(combo).toHaveAttribute('aria-haspopup', 'listbox');
    await expect(combo).toHaveAttribute('aria-autocomplete', 'list');
    await expect(mirror).not.toHaveAttribute('aria-invalid');
    await expect(mirror).not.toHaveAttribute('aria-describedby');
    await root.update({ aria: { ...aria, ariaExpanded: true, ariaControls: 'cities', ariaActiveDescendant: 'oslo' } });
    await expect(combo).toHaveAttribute('aria-expanded', 'true');
    await expect(combo).toHaveAttribute('aria-controls', 'cities');
    await expect(combo).toHaveAttribute('aria-activedescendant', 'oslo');
    await expect(combo).toBeFocused();
    expect(await readSelection(combo)).toStrictEqual([1, 3]);

    await root.update({});
    await expect(input).toBeFocused();
    await expect(input).not.toHaveAttribute('role');

    for (const attr of ['expanded', 'controls', 'haspopup', 'activedescendant', 'autocomplete', 'describedby', 'labelledby']) {
      await expect(input).not.toHaveAttribute(`aria-${attr}`);
    }

    await expect(root.getByTestId('attempts')).toHaveText('[]');
  });

  test('DrInput combines descriptions and accepts only field ARIA from a wider object', async ({ mount }) => {
    const mirrorAria = {
      ariaLabel: 'Mirror city',
      ariaLabelledBy: 'location-name',
      ariaDescribedBy: ' location-hint  location-hint ',
      ariaControls: 'cities',
      ariaExpanded: true,
      ariaHasPopup: 'listbox',
      ariaActiveDescendant: 'oslo',
      ariaAutocomplete: 'list',
    };

    const root = await mount(story, { mirrorAria, message: 'Required' });
    const field = root.getByRole('textbox', { name: 'Destination' });

    await expect(field).toHaveAccessibleDescription('Enter a city Required');
    await expect(field).toHaveAttribute('aria-describedby', /^location-hint \S+$/u);
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAttribute('aria-controls', 'cities');
    await expect(root.getByRole('button', { name: 'Clear Mirror' })).toBeVisible();

    for (const attr of ['expanded', 'haspopup', 'activedescendant', 'autocomplete']) {
      await expect(field).not.toHaveAttribute(`aria-${attr}`);
    }

    await root.update({ mirrorLabel: '', mirrorAria: { ariaLabel: 'City', ariaDescribedBy: 'location-hint' } });
    const renamed = root.getByRole('textbox', { name: 'City' });

    await expect(renamed).toHaveAttribute('aria-describedby', 'location-hint');
    await expect(renamed).not.toHaveAttribute('aria-controls');
    await expect(root.getByRole('button', { name: 'Clear City' })).toBeVisible();

    await root.update({ mirrorAria: { ariaDescribedBy: '  ' } });
    await expect(root.getByRole('textbox', { name: 'Mirror' })).not.toHaveAttribute('aria-describedby');
  });
});
