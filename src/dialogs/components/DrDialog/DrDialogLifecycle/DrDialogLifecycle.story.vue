<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import { DialogField, LocalProvider } from '@/dialogs/components/DrDialog/DrDialogLifecycle/content.support';
import { DrDialog, DrModalHost, useDrDialog } from '@/index';
import type { DialogLifecycleProps } from '@/dialogs/components/DrDialog/DrDialogLifecycle/types.support';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DialogLifecycleProps>(), {
  ready: true, active: true, title: 'Controlled editor', contextLabel: 'Local field',
});

const background = useTemplateRef<HTMLElement>('background');
const outside = useTemplateRef<HTMLButtonElement>('outside');
const root = computed(() => props.invalidRoot ? document.body : background.value);
const dialog = useDrDialog();
const requests = ref(0);
const nested = ref(false);

function countRequest() {
  requests.value += 1;
}

function openChild() {
  nested.value = true;
}

function openConfirmation() {
  return dialog.confirm({ title: props.title, description: props.description });
}

function initialFocus(panel: HTMLElement) {
  return props.outsideFocus ? outside.value : panel.querySelector('input');
}

function returnFocus() {
  return outside.value;
}
</script>

<template>
  <DrModalHost :background-root="root">
    <div
      v-if="props.ready"
      ref="background"
      data-testid="background"
    >
      <button
        ref="outside"
        type="button"
      >Return here</button>

      <button
        type="button"
        @click="openConfirmation"
      >Open confirmation</button>
    </div>

    <output aria-label="Close requests">{{ requests }}</output>

    <LocalProvider :label="props.contextLabel">
      <KeepAlive>
        <DrDialog
          v-if="props.active"
          :model-value="props.open"
          :title="props.title"
          :description="props.description"
          :aria="props.aria"
          :initial-focus="initialFocus"
          :return-focus="returnFocus"
          :mode="props.mode"
          @update:model-value="countRequest"
        >
          <DialogField />

          <button
            type="button"
            @click="openChild"
          >Open child</button>

          <DrDialog
            v-model="nested"
            title="Child"
            :return-focus="returnFocus"
          />
        </DrDialog>
      </KeepAlive>
    </LocalProvider>
  </DrModalHost>
</template>
