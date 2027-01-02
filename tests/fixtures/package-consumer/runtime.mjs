import assert from 'node:assert/strict';
import { readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

Reflect.deleteProperty(globalThis, 'Temporal');
assert.equal('Temporal' in globalThis, false);

const packageName = '@protoapps/dr-front';

const root = await import(packageName);
const icons = await import(`${packageName}/icons`);
const expected = JSON.parse(readFileSync(new URL('./expected-exports.json', import.meta.url), 'utf8'));

for (const [name, actual] of Object.entries({ root, icons })) {
  assert.deepEqual(Object.keys(actual).sort(), expected[name].toSorted());
}

const defaultIcon = await renderToString(createSSRApp(icons.DrPinFilledIcon));
assert.match(defaultIcon, /\bwidth="1em"/);
assert.match(defaultIcon, /\bheight="1em"/);

// The built component renders through Vue's VNode path, unlike the SSR-compiled SFC in Vitest.
const selectHtml = await renderToString(createSSRApp(() => h(root.DrSelect, {
  label: 'City', items: ['London', 'Paris'], modelValue: 'Paris',
})));
const combobox = /<[^>]*\brole="combobox"[^>]*>/u.exec(selectHtml)?.[0] ?? '';
const labelId = /aria-labelledby="([^"]+)"/u.exec(combobox)?.[1];
const selectLabel = /<label\b.*?<\/label>/su.exec(selectHtml)?.[0] ?? '';

assert.ok(labelId && selectLabel.includes(` id="${labelId}"`), 'DrSelect must reference its server-rendered label.');
assert.match(selectLabel, />City</u);

const buttonHtml = await renderToString(createSSRApp(() => h(root.DrButton, {
  class: 'ConsumerButton', message: ['Review changes', '  ', 'Save again'], aria: { ariaDescribedBy: 'hint' },
}, () => 'Package button')));
const descriptionId = /<button\b[^>]* aria-describedby="hint ([^" ]+)"/u.exec(buttonHtml)?.[1];
assert.ok(descriptionId && buttonHtml.includes(` id="${descriptionId}"`));
assert.match(buttonHtml, /^<span\b[^>]*\bConsumerButton\b/u);
assert.match(buttonHtml, /Review changes.*Save again/su);

const baseHtml = await renderToString(createSSRApp(() => h(root.DrButtonBase, {
  class: 'ConsumerTrigger', loading: true, role: 'switch', 'aria-expanded': 'true', 'data-extra': 'ignored',
  aria: { ariaHasPopup: 'menu', ariaExpanded: false, ariaDescribedBy: 'hint' },
}, () => 'Tasks')));
assert.match(baseHtml, /^<button\b[^>]*\bConsumerTrigger\b[^>]*>.*Tasks.*<\/button>$/su);
assert.match(baseHtml, / type="button"/u);
assert.match(baseHtml, / disabled\b/u);
assert.match(baseHtml, / aria-busy="true"/u);
assert.match(baseHtml, / aria-haspopup="menu"/u);
assert.match(baseHtml, / aria-expanded="false"/u);
assert.match(baseHtml, / aria-describedby="hint"/u);
assert.doesNotMatch(baseHtml, / role=| data-extra=| aria-expanded="true"/u);

const iconHtml = await renderToString(createSSRApp(() => h(root.DrIconButton, {
  title: 'Settings', class: 'SettingsTrigger', type: 'submit', role: 'switch', 'aria-expanded': 'true',
  aria: { ariaHasPopup: 'dialog', ariaExpanded: false },
}, () => h(icons.DrSettingsIcon))));
assert.match(iconHtml, /^<button\b[^>]*\bSettingsTrigger\b/u);
assert.match(iconHtml, / type="button"/u);
assert.match(iconHtml, / aria-label="Settings"/u);
assert.match(iconHtml, / aria-haspopup="dialog"/u);
assert.match(iconHtml, / aria-expanded="false"/u);
assert.doesNotMatch(iconHtml, / role=| aria-expanded="true"/u);

const editorHtml = await renderToString(createSSRApp(() => h(root.DrInputBase, {
  modelValue: 'Tokyo', aria: { role: 'combobox', ariaExpanded: false, ariaAutocomplete: 'list' },
}, {
  start: ({ inputId }) => h('label', { for: inputId }, 'City'),
})));
const editor = /<input\b[^>]*>/u.exec(editorHtml)?.[0] ?? '';
const editorId = / id="([^"]+)"/u.exec(editor)?.[1];
assert.ok(editorId && editorHtml.includes(`for="${editorId}"`) && editorHtml.includes(`aria-controls="${editorId}"`));
assert.match(editor, / value="Tokyo"/u);
assert.match(editor, / role="combobox"/u);
assert.match(editor, / aria-expanded="false"/u);
assert.match(editor, / aria-autocomplete="list"/u);
assert.doesNotMatch(editorHtml, /DrControl/u);

const serverPrompt = { inheritAttrs: false, async setup() {
  const service = root.useDrDialog();
  await assert.rejects(service.confirm({ title: 'Server prompt' }), /mounted <DrModalHost>/);
  return () => h('span', 'Server ready');
} };
const promptHtml = await renderToString(createSSRApp(() => h(root.DrModalHost, { backgroundRoot: null }, () => h(serverPrompt))));
assert.match(promptHtml, /Server ready/);
assert.doesNotMatch(promptHtml, /Server prompt|role="dialog"/);

const { createDialogApp } = await import('./dialogHydration.ts');
const dialogHtml = await renderToString(createDialogApp());
assert.match(dialogHtml, /hydrated-background/);
assert.match(dialogHtml, /id="hydrated-trigger"/);
const priorityButton = dialogHtml.match(/<button\b[^>]*aria-labelledby="priority-label"[^>]*>/u)?.[0] ?? '';
assert.match(priorityButton, / role="combobox"/u);
assert.match(priorityButton, / aria-haspopup="grid"/u);
assert.match(priorityButton, / aria-expanded="false"/u);
assert.match(dialogHtml, /aria-expanded="false"/);
assert.doesNotMatch(dialogHtml, /Close panel|<button[^>]*aria-activedescendant=/);
// Only the clear button has a target on the server. All popup triggers are closed.
const controls = Array.from(dialogHtml.matchAll(/aria-controls="([^"]+)"/g), match => match[1]);
assert.equal(controls.length, 1);
assert.ok(dialogHtml.match(/<button[^>]*aria-haspopup="listbox"[^>]*>/g)
  ?.some(button => button.includes(`id="${controls[0]}"`) && !button.includes('role="combobox"')));
assert.match(dialogHtml, /Hydrated languages/);
assert.match(dialogHtml, /Hydrated location/);
assert.match(dialogHtml, /role="menu"[^>]*aria-label="History"/);
assert.equal(dialogHtml.match(/role="menuitem"/g)?.length, 2);
assert.match(dialogHtml.replace(/<!--[\s\S]*?-->/g, ''), /role="menuitem"[^>]*aria-disabled="true"[^>]*>Undo/);
assert.match(dialogHtml, /<hr\b/);
const suggestionInput = dialogHtml.match(/<input[^>]*aria-autocomplete="list"[^>]*>/)?.[0];
assert.ok(suggestionInput?.includes('value="Lo"') && suggestionInput.includes('aria-expanded="false"'));
assert.doesNotMatch(suggestionInput, /aria-activedescendant|aria-controls/);
assert.match(dialogHtml, /English/);
assert.match(dialogHtml, /role="listbox"/);
assert.match(dialogHtml, /aria-multiselectable="true"/);
assert.match(dialogHtml, /role="group"/);
assert.match(dialogHtml, /Digits 2/);
assert.equal(dialogHtml.match(/role="option"/g)?.length, 3);
assert.equal(dialogHtml.match(/aria-selected="true"/g)?.length, 2);
assert.match(dialogHtml, /role="grid"/);
assert.match(dialogHtml, /role="rowgroup"/);
assert.match(dialogHtml, /role="checkbox"[^>]*aria-checked="mixed"/);
assert.equal(dialogHtml.match(/role="gridcell"/g)?.length, 4);
assert.match(dialogHtml, /Details 1/);
const active = /aria-activedescendant="([^"]+)"/.exec(dialogHtml)?.[1];
assert.ok(active && dialogHtml.includes(`id="${active}"`));
assert.doesNotMatch(dialogHtml, /role="dialog"|Opened after hydration/);
const dialogPage = new URL('./dialog.html', import.meta.url);
writeFileSync(dialogPage, readFileSync(dialogPage, 'utf8').replace('<!--server-rendered-->', dialogHtml));

assert.equal('Temporal' in globalThis, false, 'Root import/render must not install a polyfill.');

const localized = await renderToString(createSSRApp(() => h(root.DrFrontProvider, {
  backgroundRoot: null,
  language: 'ru',
  translate: ({ language, key, params }) => language === 'ru' && key === 'input.clearNamed' ? `Стереть ${params.label}` : undefined,
}, {
  default: () => h(root.DrInput, { modelValue: 'text', label: 'Email' }),
})));
const providerless = await renderToString(createSSRApp(() => h(root.DrInput, { modelValue: 'text', label: 'Email' })));

assert.match(localized, /Стереть Email/);
assert.match(providerless, /Clear Email/);

assert.throws(() => import.meta.resolve('temporal-polyfill'), { code: 'ERR_MODULE_NOT_FOUND' });
const { Temporal: hostTemporal } = await import(process.argv[2]);
globalThis.Temporal = hostTemporal;

for (const [component, model, forwarded] of [
  [root.DrButton, {}, { focusRing: undefined }],
  [root.DrButtonBase, {}, { focusRing: undefined }],
  [root.DrInput, { modelValue: '' }, { labelPosition: undefined, state: undefined, type: undefined, autocomplete: undefined }],
  [root.DrInputNumber, { modelValue: 3 }, { step: undefined, autocomplete: undefined }],
  [root.DrInputTime, { modelValue: hostTemporal.PlainTime.from('10:15:23') }, { smallestUnit: undefined }],
  [root.DrTextarea, { modelValue: '' }, { labelPosition: undefined, rows: undefined }],
]) {
  const omitted = await renderToString(createSSRApp(component, model));
  const explicit = await renderToString(createSSRApp(component, { ...model, ...forwarded }));

  assert.equal(explicit, omitted, Object.keys(forwarded).join(', '));
}

for (const [locale, dateText, timeText] of [
  ['ru-RU', '31.12.2026', '23:45'],
  ['en-US', '12/31/2026', '11:45'],
  ['en-GB', '31/12/2026', '23:45'],
]) {
  const updates = [];
  const localizedFields = await renderToString(createSSRApp(() => h(root.DrFrontProvider, { locale }, {
    default: () => [
      h(root.DrInputDate, { label: 'Date', modelValue: Temporal.PlainDate.from('2026-12-31'), 'onUpdate:modelValue': value => updates.push(value) }),
      h(root.DrInputTime, { label: 'Time', modelValue: Temporal.PlainTime.from('23:45:56.123456789'), 'onUpdate:modelValue': value => updates.push(value) }),
    ],
  })));
  assert.ok(localizedFields.includes(`value="${dateText}"`));
  assert.ok(localizedFields.includes(`value="${timeText}"`));
  assert.equal(localizedFields.includes('DrInputTime__periodButton'), locale === 'en-US');
  assert.deepEqual(updates, []);
}
process.stdout.write('[runtime] installed Date/Time SSR: 3 locales, no model writes\n');

const installedPackage = realpathSync(new URL(`./node_modules/${packageName}`, import.meta.url));
const entryFile = fileURLToPath(import.meta.resolve(packageName));
const privatePath = relative(installedPackage, entryFile).replaceAll('\\', '/');

assert.ok(statSync(entryFile).isFile(), 'The private subpath probe must refer to an existing file.');
assert.throws(() => import.meta.resolve(`${packageName}/${privatePath}`), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });

const consumer = fileURLToPath(new URL('./', import.meta.url));
const config = ts.readConfigFile(join(consumer, 'tsconfig.json'), ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, consumer);
const program = ts.createProgram([join(consumer, 'contracts.ts')], parsed.options);
const checker = program.getTypeChecker();
const source = program.getSourceFile(join(consumer, 'contracts.ts'));

assert.ok(source, 'Consumer contracts source must exist.');

for (const [entrypoint, names] of [
  [packageName, [...new Set([...expected.root, ...expected.types])]],
  [`${packageName}/icons`, expected.icons],
]) {
  const declaration = source.statements.find(node => ts.isImportDeclaration(node) && node.moduleSpecifier.text === entrypoint);
  assert.ok(declaration && ts.isStringLiteral(declaration.moduleSpecifier), `Consumer contracts must import ${entrypoint}.`);
  const symbol = checker.getSymbolAtLocation(declaration.moduleSpecifier);
  assert.ok(symbol, `The installed ${entrypoint} entry must have a TypeScript module symbol.`);
  assert.deepEqual(checker.getExportsOfModule(symbol).map(item => item.name).sort(), names.toSorted());
}
