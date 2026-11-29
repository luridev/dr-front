<script setup lang="ts">
import DrDialogSurface from '@/dialogs/components/DrDialogSurface/DrDialogSurface.vue';
import DrComponent from '@/dynamicComponents/components/DrComponent/DrComponent.vue';
import type { DrDialogOverlayContentProps } from '@/dialogs/components/DrDialogOverlayContent/types';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<DrDialogOverlayContentProps>();
</script>

<template>
  <DrDialogSurface
    :id="props.id"
    :title="props.title"
    :close="props.close"
  >
    <DrComponent :definition="props.content" />

    <template
      v-if="props.footer != null"
      #footer
    >
      <DrComponent :definition="props.footer" />
    </template>
  </DrDialogSurface>
</template>
