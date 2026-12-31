import assert from 'node:assert/strict';
import { preview } from 'vite';

const { chromium, expect } = await import(process.argv[2]);
const server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: false } });
let browser;

try {
  browser = await chromium.launch();
  const page = await browser.newPage({ locale: 'de-DE', timezoneId: 'Pacific/Honolulu' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(server.resolvedUrls.local[0]);
  await page.getByRole('button', { name: 'Show package options' }).click();
  const apply = page.getByRole('dialog', { name: 'Package options' }).getByRole('button', { name: 'Apply options' });
  await expect(apply).toBeFocused();
  await apply.press('Enter');
  await expect(page.getByRole('button', { name: 'Package options', exact: true })).toBeFocused();
  const editor = page.getByRole('textbox', { name: 'Editor' });
  await expect(editor).toHaveAccessibleDescription('Edit the shared text');
  await page.getByRole('button', { name: 'Focus editor' }).click();
  await expect(editor).toBeFocused();
  await editor.fill('Edited package text');
  const text = page.getByRole('textbox', { name: 'Text', exact: true });
  await expect(text).toHaveValue('Edited package text');
  await expect(text).toHaveAccessibleDescription('Shared value');
  await text.press('End');
  await text.pressSequentially(' here ');
  await expect(editor).toHaveValue('Edited package text here');
  await expect(text).toHaveValue('Edited package text here ');
  const nativeNumber = page.getByRole('textbox', { name: 'Native number', exact: true });
  await expect(nativeNumber).toHaveValue('5');
  await expect(page.locator('#native-number-model')).toHaveText('5');
  await expect(page.locator('#native-number-updates')).toHaveText('1');
  await page.getByRole('button', { name: 'Set native number', exact: true }).click();
  await expect(nativeNumber).toHaveValue('5');
  await expect(page.locator('#native-number-model')).toHaveText('5');
  await expect(page.locator('#native-number-updates')).toHaveText('2');
  const date = page.getByRole('textbox', { name: 'Date', exact: true });
  const time = page.getByRole('textbox', { name: 'Time', exact: true });
  const number = page.getByRole('spinbutton', { name: 'Number', exact: true });
  const models = page.locator('output').and(page.getByRole('status', { name: 'Temporal models', exact: true }));
  const updates = page.locator('#updates');

  for (const input of [text, date, page.getByRole('textbox', { name: 'Code', exact: true })]) {
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input.locator('xpath=ancestor::*[@data-dr-focus-surface][1]')).not.toHaveClass(/DrControl__control_error/);
  }
  await expect(time).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByRole('button', { name: 'Clear temporal field' })).toHaveCount(2);
  await page.getByRole('button', { name: 'Update field ARIA' }).click();
  await expect(page.getByRole('button', { name: 'Reset temporal field' })).toHaveCount(2);
  for (const input of [date, time]) {
    await expect(input).not.toHaveAttribute('aria-invalid');
    for (const attribute of ['role', 'aria-valuenow', 'aria-valuemin', 'aria-valuemax', 'aria-valuetext']) {
      await expect(input).not.toHaveAttribute(attribute);
    }
  }
  await expect(time.locator('xpath=ancestor::*[@data-dr-focus-surface][1]')).toHaveClass(/DrControl__control_error/);
  await expect(number).not.toHaveAttribute('aria-invalid', 'true');
  await expect(number).toHaveAttribute('aria-valuenow', '1234567');
  await expect(number).toHaveAttribute('aria-valuemax', '10');
  await expect(page.locator('#number-status')).toHaveText('valid');

  for (const [locale, dateText, timeText, numberText] of [
    ['en-US', '12/31/2026', '11:45', '1,234,567'],
    ['ru-RU', '31.12.2026', '23:45', '1\u00a0234\u00a0567'],
    ['en-GB', '31/12/2026', '23:45', '1,234,567'],
  ]) {
    await page.getByRole('combobox', { name: 'Locale' }).selectOption(locale);
    await expect(date).toHaveValue(dateText);
    await expect(time).toHaveValue(timeText);
    await expect(number).toHaveValue(numberText);
    await expect(models).toHaveText('2026-12-31|23:45:56.123456789|1234567');
    await expect(updates).toHaveText('0');
  }

  await page.getByRole('combobox', { name: 'Locale' }).selectOption('en-US');
  const period = page.getByRole('button', { name: 'Переключить поле «Time» на AM', exact: true });
  await expect(period).toHaveText('PM');
  assert.equal(await period.evaluate(element => getComputedStyle(element).minWidth), '44px');
  await period.click();
  await expect(models).toHaveText('2026-12-31|11:45:56.123456789|1234567');
  await expect(updates).toHaveText('1');
  await date.fill('02292024');
  await expect(date).toHaveValue('02/29/2024');
  await number.fill('-12345');
  await expect(number).toHaveValue('-12,345');
  await expect(models).toHaveText('2024-02-29|11:45:56.123456789|-12345');
  const code = page.getByRole('textbox', { name: 'Code', exact: true });
  await code.fill('123456');
  await expect(code).toHaveValue('123-456');
  const digits = page.getByRole('textbox', { name: 'Digits', exact: true });
  await digits.fill('001234567890');
  await expect(digits).toHaveValue('001234567890');
  const serial = page.getByRole('textbox', { name: 'Serial', exact: true });
  await serial.fill('CD5678');
  await expect(serial).toHaveValue('CD-5678');
  const repeated = page.getByRole('textbox', { name: 'Repeated', exact: true });
  await repeated.fill('98765');
  await expect(repeated).toHaveValue('98765');
  await expect(page.locator('#masked-models')).toHaveText('123456|001234567890|CD5678|98765');
  const feedback = page.getByRole('button', { name: 'Feedback', exact: true });
  const icon = feedback.locator('svg.feedback-icon');
  await expect(icon).toHaveCSS('width', '20px');
  await expect(icon).toHaveCSS('height', '20px');
  await expect(icon).toHaveAttribute('aria-hidden', 'true');
  await expect(icon).toHaveAttribute('focusable', 'false');
  await feedback.evaluate(button => { button.style.color = 'rgb(37, 91, 118)'; });
  await expect(icon.locator('path')).toHaveCSS('stroke', 'rgb(37, 91, 118)');
  await feedback.click();
  await expect(page.getByText('Package consumer notification', { exact: true })).toBeVisible();
  const templateOpener = page.getByRole('button', { name: 'Open package dialog' });
  await templateOpener.press('Enter');
  const templateDialog = page.getByRole('alertdialog', { name: 'Package dialog' });
  await expect(templateDialog).toHaveAccessibleDescription('Installed Vue template');
  const done = templateDialog.getByRole('button', { name: 'Done' });
  await expect(done).toBeFocused();
  await expect(templateDialog.getByRole('button')).toHaveCount(1);
  await done.press('Escape');
  await expect(done).toBeFocused();
  await done.press('Enter');
  await expect(templateOpener).toBeFocused();

  const csp = [];
  page.on('console', message => { if (/hydration/i.test(message.text())) errors.push(message.text()); });
  await page.exposeFunction('recordCspViolation', directive => csp.push(directive));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', event => window.recordCspViolation(event.effectiveDirective));
  });
  await page.goto(new URL('dialog.html', server.resolvedUrls.local[0]).href);
  const dialog = page.getByRole('dialog', { name: 'Hydrated dialog' });
  await expect(dialog).toHaveAccessibleDescription('Opened after hydration');
  await expect(dialog).toHaveCSS('width', '640px');
  await expect(page.locator('#hydrated-background')).toHaveAttribute('inert');
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
  const nestedOpener = dialog.getByRole('button', { name: 'Open nested' });
  await expect(nestedOpener).toHaveAttribute('aria-haspopup', 'dialog');
  await nestedOpener.press('Enter');
  const nested = page.getByRole('dialog', { name: 'Nested dialog' });
  await expect(nested.getByRole('heading')).toBeFocused();
  const orders = await page.locator('.DrOverlayLayer').evaluateAll(layers => layers.map(layer => Number(getComputedStyle(layer).zIndex)));
  assert.equal(orders.length, 2);
  assert.ok(orders[1] > orders[0], 'CSP must allow the dynamic layer order');
  await page.keyboard.press('Escape');
  await expect(nested).toHaveCount(0);
  await expect(nestedOpener).toBeFocused();
  await expect(nestedOpener).toHaveAttribute('aria-expanded', 'false');
  const review = dialog.getByRole('button', { name: 'Review import' });
  await review.press('Enter');
  const confirm = page.getByRole('dialog', { name: 'Approve import?' });
  await expect(confirm.getByRole('button', { name: 'Keep reviewing' })).toBeFocused();
  await confirm.getByRole('button', { name: 'OK' }).press('Enter');
  const ack = page.getByRole('alertdialog', { name: 'Import approved' }).getByRole('button', { name: 'OK' });
  await expect(ack).toBeFocused();
  await ack.press('Enter');
  await expect(dialog.locator('output')).toHaveText('Reviewed');
  await expect(review).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('#hydrated-background')).not.toHaveAttribute('inert');
  await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
  const reopen = page.getByRole('button', { name: 'Open again', includeHidden: true });
  await expect(reopen).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(reopen).toHaveAttribute('aria-expanded', 'false');
  await reopen.press('Enter');
  await expect(dialog).toBeVisible();
  await expect(reopen).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(reopen).toBeFocused();
  const panelTrigger = page.getByRole('button', { name: 'Open panel' });
  await panelTrigger.press('Space');
  const panel = page.getByRole('dialog', { name: 'Hydrated panel' });
  await expect(panel.getByRole('button')).toBeFocused();
  await expect(panelTrigger).toHaveAttribute('aria-controls', await panel.getAttribute('id') ?? '');
  await page.keyboard.press('Escape');
  await expect(reopen).toBeFocused();
  await expect(panelTrigger).not.toHaveAttribute('aria-controls');
  const choice = page.getByRole('combobox', { name: 'Hydrated choice' });
  await expect(choice).toHaveText('0');
  await choice.press('ArrowDown');
  const choices = page.getByRole('listbox', { name: 'Hydrated choice' });
  await expect(choices).toBeVisible();
  await expect(choice).toHaveAttribute('aria-controls', await choices.getAttribute('id') ?? '');
  await expect(choice).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(choices).toHaveCount(0);
  await expect(choice).toHaveText('1');
  await expect(choice).not.toHaveAttribute('aria-activedescendant');
  process.stdout.write('[select] installed package SSR, hydration and keyboard selection verified\n');
  const list = page.getByRole('listbox', { name: 'Hydrated numbers' });
  await expect(list.getByRole('group', { name: 'Digits 2' }).getByRole('option')).toHaveCount(2);
  await list.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Space');
  await expect(list.getByRole('option', { selected: true })).toHaveText(['0', '1']);
  await expect(list).toHaveAttribute('aria-activedescendant', await list.getByRole('option').nth(1).getAttribute('id') ?? '');
  process.stdout.write('[listbox] installed package SSR, hydration IDs, groups and keyboard selection verified\n');
  const grid = page.getByRole('grid', { name: 'Hydrated crew' });
  const toggle = grid.getByRole('checkbox', { name: 'Crew' });
  await expect(toggle).toHaveAttribute('aria-checked', 'mixed');
  await grid.focus();
  await page.keyboard.press('F2');
  await expect(grid.getByRole('button', { name: 'Details 1' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(grid).toBeFocused();
  await page.keyboard.press('Home');
  await expect(grid).toHaveAttribute('aria-activedescendant', await toggle.getAttribute('id') ?? '');
  await page.keyboard.press('Space');
  await expect(grid.getByRole('gridcell', { selected: true })).toHaveCount(3);
  process.stdout.write('[grid] installed package hydration IDs, actions and group selection verified\n');
  assert.deepEqual(csp, []);
  process.stdout.write('[dialog] installed package SSR hydration, strict CSP, nested focus and layer styles verified\n');
  assert.deepEqual(errors, []);
  process.stdout.write(`[browser] installed package: 3 locales, model preservation, ARIA overrides, AM/PM, precision, edits, toast and CSS (Chromium ${browser.version()})\n`);
} finally {
  await browser?.close();
  await new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve()));
}
