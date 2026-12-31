<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { DrDialog, DrDropdown, DrSelect } from '@/index';
import type { LayerProps } from '@/overlays/components/DrDropdown/DrDropdownLayers/types.support';

defineOptions({ inheritAttrs: false });

const props = defineProps<LayerProps>();
const open = ref(false);
const dialog = ref(false);
const preview = ref(false);
const apply = useTemplateRef<HTMLButtonElement>('apply');
const opener = useTemplateRef<HTMLButtonElement>('opener');
const city = ref('Rome');
const cities = ['Rome', 'Paris'];
const closes = ref(0);

function handleRequest(value: boolean) {
  if (!value) {
    closes.value += 1;
  }

  open.value = value;
}

function showPreview() {
  preview.value = true;
}

function showDialog() {
  dialog.value = true;
}

function returnToApply() {
  return apply.value;
}

function returnToOpener() {
  return opener.value;
}
</script>

<template>
  <div class="GalleryExample">
    <DrDropdown
      title="Settings"
      :open="props.forceClose ? false : open"
      :modal-below="props.parentModal ? 1200 : undefined"
      @update:open="handleRequest"
    >
      <template #trigger="{ dom }">
        <button
          type="button"
          v-bind="dom"
        >Settings</button>
      </template>

      <template #default>
        <input
          aria-label="Draft"
          data-dr-dialog-initial-focus
        />

        <DrSelect
          v-model="city"
          :items="cities"
          label="City"
        />

        <DrDropdown
          title="Theme"
          :modal-below="props.nested ? undefined : 560"
        >
          <template #trigger="{ dom }">
            <button
              type="button"
              v-bind="dom"
            >Theme</button>
          </template>

          <template #default="{ close }">
            <button
              ref="apply"
              type="button"
              data-dr-dialog-initial-focus
              @click="close"
            >Apply</button>

            <template v-if="props.nested">
              <button
                v-if="props.previewAction !== 'removed'"
                type="button"
                :disabled="props.previewAction === 'disabled'"
                @click="showPreview"
              >Preview</button>

              <DrDialog
                v-model="preview"
                :return-focus="props.fallback ? returnToApply : undefined"
                title="Preview"
              />
            </template>
          </template>
        </DrDropdown>

        <button
          ref="opener"
          type="button"
          @click="showDialog"
        >Review</button>

        <DrDialog
          v-model="dialog"
          title="Review"
          :return-focus="returnToOpener"
        >
          <input aria-label="Comment" />
        </DrDialog>
      </template>
    </DrDropdown>

    <span data-testid="closes">{{ closes }}</span>

    <DrDialog
      :model-value="props.outside"
      title="Independent"
    />
  </div>
</template>
