import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

const scenarios = {
  button: ['DrButton'],
  select: ['DrSelect'],
  dialog: ['DrDialog', 'DrModalHost'],
  service: ['useDrDialog', 'DrModalHost'],
  plain: ['DrInput'],
  pattern: ['DrMaskedInput'],
  regexp: ['DrMaskedInput'],
  number: ['DrInputNumber'],
  date: ['DrInputDate'],
  time: ['DrInputTime'],
  combined: ['DrInput', 'DrMaskedInput', 'DrInputNumber', 'DrInputDate', 'DrInputTime'],
};

async function buildConsumer(entries) {
  const sources = new Map(Object.entries(entries).map(([name, components]) => [
    `\0dr-front-consumer-${name}`,
    components.includes('useDrDialog') ? `
      import { createApp, h, ref } from 'vue';
      import { DrModalHost, useDrDialog } from '@protoapps/dr-front';
      const Action = { setup() {
        const dialog = useDrDialog();
        return () => h('button', { onClick: () => dialog.confirm({ title: 'Continue?' }) }, 'Review');
      } };
      createApp({ setup() {
        const background = ref(null);
        return () => h(DrModalHost, { backgroundRoot: background.value }, () => h('main', { ref: background }, [h(Action)]));
      }}).mount('#app');
    ` : `
      import { createApp, h, ref } from 'vue';
      import { ${components.join(', ')} } from '@protoapps/dr-front';
      createApp({ setup() {
        const values = [${components.map((component) => `ref(${component === 'DrInput' ? "'abc'" : component === 'DrMaskedInput' ? "'123456'" : component === 'DrInputNumber' ? '42' : 'null'})`).join(', ')}];
        return () => h('div', {}, [${components.map((component, index) => `h(${component}, {
          modelValue: values[${index}].value,
          ${component === 'DrMaskedInput' ? `mask: ${name === 'regexp' ? "{ mask: /^[0-9]*$/ }" : "'000-000'"},` : ''}
          'onUpdate:modelValue': value => values[${index}].value = value,
        })`).join(', ')}]);
      }}).mount('#app');
    `,
  ]));
  return buildSources(sources);
}

async function buildSources(sources) {
  const result = await build({
    configFile: false,
    logLevel: 'error',
    plugins: [{
      name: 'consumer-entry',
      resolveId: (id) => sources.has(id) ? id : null,
      load: (id) => sources.get(id),
    }],
    build: { write: false, rolldownOptions: { input: [...sources.keys()] } },
  });

  return result.output.filter((output) => output.type === 'chunk');
}

function getMaskModules(chunks) {
  return new Set(chunks.flatMap((chunk) => Object.entries(chunk.modules)
    .filter(([id, module]) => /node_modules[/\\]imask[/\\]/.test(id) && module.renderedLength !== 0)
    .map(([id]) => id)));
}

function getServiceModules(chunks) {
  return chunks.flatMap((chunk) => Object.entries(chunk.modules)
    .filter(([id, module]) => module.renderedLength !== 0 && (
      /[/\\](?:dialogs|overlays|feedback[/\\]toasts)[/\\]/.test(id) || /[/\\]configuration[/\\]messages[/\\]dialog\.js$/.test(id)
    ))
    .map(([id]) => id));
}

function getFloatingModules(chunks) {
  return chunks.flatMap((chunk) => Object.entries(chunk.modules)
    .filter(([id, module]) => /node_modules[/\\](?:@floating-ui|focus-trap|tabbable)[/\\]/.test(id) && module.renderedLength !== 0)
    .map(([id]) => id));
}

for (const [scenario, components] of Object.entries(scenarios)) {
  const chunks = await buildConsumer({ [scenario]: components });
  const maskModules = getMaskModules(chunks);

  if (scenario === 'button') {
    assert.equal(maskModules.size, 0, 'DrButton must not bundle IMask.');
    assert.deepEqual(getFloatingModules(chunks), [], 'DrButton must not bundle Floating UI, focus-trap or tabbable.');
    assert.deepEqual(getServiceModules(chunks), [], 'DrButton must not bundle overlay or toast infrastructure.');
  } else if (scenario === 'dialog' || scenario === 'service') {
    const modules = getFloatingModules(chunks);
    assert.ok(modules.some(id => id.includes('focus-trap')), 'DrDialog must include its focus trap.');
    assert.ok(modules.every(id => !id.includes('@floating-ui')), 'DrDialog must not load Select positioning.');
    const prompt = getServiceModules(chunks).some(id => id.includes('DrDialogPrompt'));
    assert.equal(prompt, scenario === 'service', 'Only the service entry should include its prompt.');
    assert.equal(maskModules.size, 0);
  } else if (scenario === 'select') {
    assert.ok(getFloatingModules(chunks).length > 0, 'DrSelect must retain its floating and focus engines.');
    assert.equal(maskModules.size, 0, 'DrSelect must not bundle IMask.');
  } else if (scenario === 'plain') {
    assert.equal(maskModules.size, 0, 'A consumer importing only DrInput must not bundle IMask.');
    assert.deepEqual(getFloatingModules(chunks), [], 'DrInput must not bundle floating or dialog focus engines.');
    assert.deepEqual(getServiceModules(chunks), [], 'DrInput configuration must not bring toast or overlay infrastructure.');
  } else {
    assert.ok(maskModules.size > 0, `${scenario} must retain the mask engine.`);
  }

  const minified = chunks.reduce((size, chunk) => size + Buffer.byteLength(chunk.code), 0);
  const gzip = chunks.reduce((size, chunk) => size + gzipSync(chunk.code, { level: 9 }).length, 0);

  process.stdout.write(`[isolation] ${scenario}: ${minified} bytes, gzip ${gzip} bytes, IMask modules ${maskModules.size}\n`);
}

const iconChunks = await buildSources(new Map([['\0dr-front-consumer-icon', `
  import { createApp, h } from 'vue';
  import { DrSearchIcon } from '@protoapps/dr-front/icons';
  createApp({ render: () => h(DrSearchIcon, { size: 20 }) }).mount('#app');
`]]));
const { icons } = JSON.parse(readFileSync(new URL('./expected-exports.json', import.meta.url), 'utf8'));
const includedIcons = icons.filter(name => iconChunks.some(chunk => chunk.code.includes(name)));
assert.deepEqual(includedIcons, ['DrSearchIcon'], 'Only the imported icon should occur in the consumer bundle.');
process.stdout.write('[isolation] single icon: only DrSearchIcon retained\n');

const chunks = await buildConsumer({
  plain: scenarios.plain,
  masked: ['DrMaskedInput', 'DrInputNumber', 'DrInputDate', 'DrInputTime'],
  dialog: scenarios.dialog,
  service: scenarios.service,
});
const plain = chunks.find((chunk) => chunk.facadeModuleId === '\0dr-front-consumer-plain');

assert.ok(plain, 'The plain-field entry must exist.');
assert.ok(getMaskModules(chunks).size > 0, 'The other entry must retain its masks.');
assert.ok(getFloatingModules(chunks).some(id => id.includes('focus-trap')), 'The dialog entry must retain its focus trap.');

const byFile = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
const reachable = new Set();

function visit(chunk) {
  if (reachable.has(chunk)) return;
  reachable.add(chunk);
  for (const file of chunk.imports) {
    assert.ok(byFile.has(file), `Unexpected external consumer import: ${file}`);
    visit(byFile.get(file));
  }
}

visit(plain);
assert.equal(getMaskModules([...reachable]).size, 0, 'The plain page must not statically load IMask from shared chunks.');
assert.deepEqual(getServiceModules([...reachable]), [], 'The plain page must not load service infrastructure through configuration.');
assert.deepEqual(getFloatingModules([...reachable]), [], 'The plain page must not load floating or focus engines through shared chunks.');
process.stdout.write('[isolation] multi-page plain dependency graph: no IMask, dialogs, overlays or focus engines\n');
