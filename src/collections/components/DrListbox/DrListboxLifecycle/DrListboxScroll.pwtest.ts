import { expect, test } from '~/tests/playwright/fixtures';
import type { Locator, Page } from '@playwright/test';

const story = 'collections/components/DrListbox/DrListboxLifecycle/DrListboxLifecycle';
const items = Array.from({ length: 64 }, (_, index) => index);

function scrollTop(list: Locator) {
  return list.evaluate((root) => root.scrollTop);
}

async function scrollIntoMiddle(page: Page, list: Locator) {
  // Keep the pointer in the padding so hovering a row cannot change the active descendant.
  const point = await list.evaluate((root) => {
    const rect = root.getBoundingClientRect();

    const distance = (root.scrollHeight - rect.height) / 2;

    return { x: rect.left + 2, y: rect.top + rect.height / 2, distance, top: root.scrollTop };
  });

  await page.mouse.move(point.x, point.y);
  const steps = 6;
  const step = Math.floor(point.distance / steps);
  const target = point.top + steps * step;

  for (let i = 0; i < steps; i += 1) {
    await page.mouse.wheel(0, step);
  }

  // WebKit can still be scrolling after the last wheel event has been dispatched.
  await expect.poll(() => scrollTop(list)).toBe(target);

  return target;
}

async function visibleTarget(list: Locator, role: 'option' | 'group' = 'option') {
  return list.evaluate((root, target) => {
    const viewport = root.getBoundingClientRect();
    const middle = viewport.top + viewport.height / 2;
    const elements = root.querySelectorAll(`[role="${target}"]`);

    for (const element of elements) {
      const label = element.getAttribute('aria-labelledby');
      const node = label == null ? element : document.getElementById(label);
      const rect = node?.getBoundingClientRect();

      if (rect != null && rect.top >= viewport.top && rect.bottom <= viewport.bottom &&
        (target === 'group' || rect.bottom >= middle)) {
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, text: element.textContent };
      }
    }

    throw new Error('No fully visible target');
  }, role);
}

test.describe('DrListbox scrolling', () => {
  for (const multiple of [false, true]) {
    test(`pointer entry keeps the viewport in ${multiple ? 'multiple' : 'single'} mode`, async ({ mount, page }) => {
      const root = await mount(story, multiple ? { items, selected: [0] } : { items });
      const list = root.getByRole('listbox');
      const top = await scrollIntoMiddle(page, list);
      const target = await visibleTarget(list);
      await expect(list).not.toBeFocused();

      // Locator.click() could scroll a row into view before the component handles the click.
      await page.mouse.click(target.x, target.y);
      await expect(list).toBeFocused();
      const value = Number(target.text);
      await expect(root.getByRole('status')).toHaveText(JSON.stringify(multiple ? [[0, value]] : [value]));
      expect(await scrollTop(list)).toBe(top);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      const requests = multiple ? [[0, value], [0, value + 1]] : [value, value + 1];
      await expect(root.getByRole('status')).toHaveText(JSON.stringify(requests));
      await page.mouse.click(target.x, target.y);
      const original = list.getByRole('option', { name: String(value), exact: true });
      await expect(list).toHaveAttribute('aria-activedescendant', await original.getAttribute('id') ?? '');
      expect(await scrollTop(list)).toBe(top);
    });
  }

  test('a disabled row and group label leave selection and scroll alone', async ({ mount, page }) => {
    const root = await mount(story, { items, grouped: true, selected: [0], limit: 1 });
    const list = root.getByRole('listbox');
    const top = await scrollIntoMiddle(page, list);
    const option = await visibleTarget(list);
    await page.mouse.click(option.x, option.y);
    expect(await scrollTop(list)).toBe(top);
    const heading = await visibleTarget(list, 'group');
    await page.mouse.click(heading.x, heading.y);
    expect(await scrollTop(list)).toBe(top);
    await expect(root.getByRole('status')).toHaveText('[]');
  });

  test('manual scroll survives data updates until keyboard entry or navigation', async ({ mount, page }) => {
    const props = { items, selected: [0] };
    const root = await mount(story, props);
    const list = root.getByRole('listbox');
    const first = list.getByRole('option').first();
    const top = await scrollIntoMiddle(page, list);
    await root.update({ ...props, items: [...items] });
    expect(await scrollTop(list)).toBe(top);
    await root.getByRole('button', { name: 'Focus' }).press('Shift+Tab');
    await expect(list).toBeFocused();
    await expect(first).toBeInViewport({ ratio: 1 });

    const focusedTop = await scrollIntoMiddle(page, list);
    await root.update({ ...props, limit: 1 });
    expect(await scrollTop(list)).toBe(focusedTop);
    await page.keyboard.press('Home');
    await expect(first).toBeInViewport({ ratio: 1 });
    const previous = await scrollIntoMiddle(page, list);
    await root.update({ ...props, disabled: [0] });
    expect(await scrollTop(list)).toBe(previous);
    await page.keyboard.press('ArrowDown');
    await expect(list.getByRole('option').nth(2)).toBeInViewport({ ratio: 1 });
  });

  test('consecutive reorders keep the active option visible under fractional zoom', async ({ mount, page }) => {
    await page.setViewportSize({ width: 1080, height: 900 });
    const props = { items, value: 0 };
    const root = await mount(story, props);
    const list = root.getByRole('listbox');
    const option = list.getByRole('option', { name: '0', exact: true });

    await page.addStyleTag({ content: 'html { zoom: 1.25; } [role="listbox"] { zoom: 1.5; }' });
    await list.focus();
    await root.update({ ...props, items: [...items.slice(1, 48), 0, ...items.slice(48)] });
    await expect(option).toBeInViewport({ ratio: 1 });
    await root.update(props);
    await expect(list).toHaveAttribute('aria-activedescendant', await option.getAttribute('id') ?? '');
    await expect(option).toBeInViewport({ ratio: 1 });
  });

  for (const popup of [undefined, 'panel', 'trigger']) {
    test(`reveals a filtered selection on return (${popup ?? 'standalone'})`, async ({ mount, page }) => {
      const props = { popup, items, selected: [63], limit: 1 };
      const root = await mount(story, { ...props, items: items.slice(0, -1) });
      const list = page.getByRole('listbox');
      const owner = popup === 'trigger' ? root.getByRole('combobox') : list;

      if (popup == null) {
        await root.getByRole('button', { name: 'Focus' }).press('Shift+Tab');
      } else {
        await root.getByRole(popup === 'panel' ? 'button' : 'combobox', { name: 'Pick' }).press('Enter');
      }

      await expect(owner).toBeFocused();
      await expect(list.getByRole('option', { disabled: true })).toHaveCount(63);
      await expect(owner).not.toHaveAttribute('aria-activedescendant');
      await scrollIntoMiddle(page, list);
      await root.update(props);
      await expect(owner).toBeFocused();
      const selected = list.getByRole('option', { selected: true });
      await expect(owner).toHaveAttribute('aria-activedescendant', await selected.getAttribute('id') ?? '');
      // Check visibility before Enter can bring the active row into view on its own.
      await expect(selected).toBeInViewport({ ratio: 1 });
      await expect(root.getByRole('status')).toHaveText('[]');
      await page.keyboard.press('Enter');
      await expect(root.getByRole('status')).toHaveText('[[]]');
    });
  }

  test('restoring an available option outside focus waits for keyboard entry', async ({ mount, page }) => {
    const root = await mount(story, { items, disabled: items });
    const list = root.getByRole('listbox');
    const top = await scrollIntoMiddle(page, list);
    await root.update({ items, disabled: items.slice(0, -1) });
    await expect(list).not.toBeFocused();
    expect(await scrollTop(list)).toBe(top);
    await root.getByRole('button', { name: 'Focus' }).press('Shift+Tab');
    await expect(list).toBeFocused();
    await expect(list.getByRole('option').last()).toBeInViewport({ ratio: 1 });
    await expect(root.getByRole('status')).toHaveText('[]');
  });

  for (const popup of ['panel', 'trigger']) {
    test(`refresh keeps the dropdown scroll position with focus on the ${popup}`, async ({ mount, page }) => {
      const props = { popup, items, selected: [0] };
      const root = await mount(story, props);
      const trigger = root.getByRole(popup === 'panel' ? 'button' : 'combobox', { name: 'Pick' });
      await trigger.press('Enter');
      const list = page.getByRole('listbox');
      const owner = popup === 'panel' ? list : trigger;
      await expect(list).toBeVisible();
      await expect(owner).toBeFocused();
      const top = await scrollIntoMiddle(page, list);
      await root.update({ ...props, items: [...items], limit: 2 });
      expect(await scrollTop(list)).toBe(top);
      const target = await visibleTarget(list);
      await page.mouse.click(target.x, target.y);
      await expect(root.getByRole('status')).toHaveText(JSON.stringify([[0, Number(target.text)]]));
      await expect(owner).toBeFocused();
      expect(await scrollTop(list)).toBe(top);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    });
  }
});
