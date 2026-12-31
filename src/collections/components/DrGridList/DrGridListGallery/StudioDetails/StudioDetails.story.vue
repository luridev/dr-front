<script setup lang="ts">
import { ref } from 'vue';
import { DrButtonBase, DrDialog } from '@/index';
import type { StudioDetailsProps } from '@/collections/components/DrGridList/types.support';

defineOptions({ inheritAttrs: false });

const props = defineProps<StudioDetailsProps>();
const open = ref(false);

function show() {
  open.value = true;
}

function close() {
  open.value = false;
}
</script>

<template>
  <DrButtonBase
    :disabled="props.disabled"
    variant="outline"
    size="small"
    :aria="{ ariaLabel: `Details for ${props.studio.name}`, ariaHasPopup: 'dialog' }"
    @click="show"
  >Details</DrButtonBase>

  <DrDialog
    v-model="open"
    :title="props.studio.name"
    :description="`${props.studio.floor} · ${props.studio.seats} seats. ${props.studio.equipment}.`"
    mode="dismissible"
  >
    <template #footer>
      <DrButtonBase @click="close">Done</DrButtonBase>
    </template>
  </DrDialog>
</template>
