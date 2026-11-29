# Dr Front

> The web is terminally ill.

UI components for Vue 3.

## Installation

```sh
npm install @protoapps/dr-front
```

## Requirements

- **Vue:** `^3.5.40` (peer dependency).
- **TypeScript:** 6.0+, with published declarations validated using `moduleResolution: "Bundler"`.
- **Browsers:** Baseline Widely Available at the end of 2026.
- **Temporal:** `DrInputDate` and `DrInputTime` require a global `Temporal` implementation, either native or supplied by your application through a polyfill. Dr Front does not install a runtime polyfill automatically. Other components do not require Temporal.

## Usage

The stylesheet is required; import it once in your application entry point.

```ts
import { DrFrontProvider, DrButton, useDrToast } from '@protoapps/dr-front';
import { DrCloseIcon } from '@protoapps/dr-front/icons';

import '@protoapps/dr-front/styles.css';
```

`DrInputNumber` works with JavaScript safe integers.

`DrMaskedInput` uses [IMask](https://imask.js.org/guide.html) and accepts a pattern string or a native IMask options object. Its `v-model` contains IMask's `unmaskedValue` as a string.

## Configuration

Ordinary UI components work without a provider. `DrFrontProvider` combines configuration, `DrToastHost` and `DrModalHost`; all of its props are optional.

```vue
<DrFrontProvider language="ru" locale="en-GB">
  <ApplicationContent />
</DrFrontProvider>
```

`useDrToast()` must be called synchronously during `setup()` in a descendant of `DrFrontProvider` or `DrToastHost`.

To enable the modal mode of `DrSelect`, pass a mounted application container (`HTMLElement`) inside `body` as `background-root` to `DrFrontProvider` or `DrModalHost`. Without a valid root, `DrSelect` uses a popup.

`DrConfigProvider`, `DrToastHost` and `DrModalHost` can also be used independently.

Supported languages: `en`, `ru`. Supported locales: `en-US`, `en-GB`, `ru-RU`. The defaults are `en` and `en-US`. Set `language` and `locale` independently to choose UI messages and regional number, date and time formatting.

## Dialogs

`DrDialog` uses a boolean `v-model` and a required `title`. Pass a template ref for the application content to the nearest `DrModalHost` or `DrFrontProvider`. The host makes that content inert while a modal is open.

```vue
<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { DrDialog, DrModalHost } from '@protoapps/dr-front';

defineOptions({ inheritAttrs: false });

const background = useTemplateRef<HTMLElement>('background');
const open = ref(false);
</script>

<template>
  <DrModalHost :background-root="background">
    <main ref="background">
      <button @click="open = true">Import summary</button>
      <DrDialog v-model="open" title="Import complete">Twelve notes were imported.</DrDialog>
    </main>
  </DrModalHost>
</template>
```

The [dialog gallery](src/dialogs/components/DrDialog/DrDialogGallery.story.vue) shows both modes, focus management, nested forms and scrollable content.

Call `useDrDialog()` in a descendant’s `setup()`, then open a prompt from an action once the host is mounted.

```ts
import { useDrDialog } from '@protoapps/dr-front';

const dialog = useDrDialog();
async function reviewImport() {
  if (await dialog.confirm({ title: 'Import these notes?' })) {
    await dialog.message({ title: 'Import approved' });
  }
}
```
