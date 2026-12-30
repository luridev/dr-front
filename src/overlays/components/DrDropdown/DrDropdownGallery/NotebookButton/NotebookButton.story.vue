<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { DrChevronDownIcon, DrFolderOpenIcon } from '@/icons';
import type { NotebookButtonProps } from '@/overlays/components/DrDropdown/DrDropdownGallery/NotebookButton/types.support';

defineOptions({ inheritAttrs: false });

const props = defineProps<NotebookButtonProps>();
const button = useTemplateRef<HTMLButtonElement>('button');

defineExpose({
  get element() {
    return button.value;
  },
});
</script>

<template>
  <button
    ref="button"
    type="button"
    class="NotebookButton"
    :class="$attrs.class"
    :aria-controls="props.aria.ariaControls"
    :aria-expanded="props.aria.ariaExpanded"
    :aria-haspopup="props.aria.ariaHasPopup"
    @click="props.onClick"
    @keydown="props.onKeydown"
  >
    <DrFolderOpenIcon :size="18" />

    <slot />

    <DrChevronDownIcon :size="16" />
  </button>
</template>

<style scoped>
  .NotebookButton {
    display: inline-flex;
    align-items: center;
    gap: var(--dr-space-small);
    padding: var(--dr-space-small) var(--dr-space-medium);
    border: 1px solid var(--dr-color-border-primary);
    border-radius: var(--dr-border-radius-control);
    background-color: var(--dr-color-background-base);
    color: var(--dr-color-text-primary);
    font: inherit;
    cursor: pointer;
  }

  .NotebookButton:hover,
  .NotebookButton[aria-expanded='true'] {
    background-color: var(--dr-color-layer-hover);
  }
</style>
