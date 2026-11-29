<script setup lang="ts">
import { useId } from 'vue';
import DrButton from '@/actions/components/DrButton/DrButton.vue';
import DrDialogSurface from '@/dialogs/components/DrDialogSurface/DrDialogSurface.vue';
import { useDialogTranslation } from '@/dialogs/composables/useDialogTranslation/useDialogTranslation';
import type { DrDialogPromptProps } from '@/dialogs/components/DrDialogPrompt/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrDialogPromptProps>();
const id = useId();
const t = useDialogTranslation();

function confirm() {
  props.answer(true);
}

function cancel() {
  props.answer(false);
}

function initialFocus(root: HTMLElement) {
  return root.querySelector<HTMLButtonElement>('footer button');
}
</script>

<template>
  <DrDialogSurface
    :id="id"
    :title="props.title"
    :description="props.description"
    :role="props.role"
    :close="props.close"
    :initial-focus="initialFocus"
  >
    <template #footer>
      <DrButton
        v-if="props.cancelButton != null"
        :variant="props.cancelButton.variant"
        :size="props.cancelButton.size"
        :state="props.cancelButton.state"
        @click="cancel"
      >{{ props.cancelButton.label ?? t('dialog.cancel') }}</DrButton>

      <DrButton
        :variant="props.button?.variant ?? 'solid'"
        :size="props.button?.size"
        :state="props.button?.state"
        @click="confirm"
      >{{ props.button?.label ?? t('dialog.ok') }}</DrButton>
    </template>
  </DrDialogSurface>
</template>
