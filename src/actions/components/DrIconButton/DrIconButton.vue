<script setup lang="ts">
import { computed } from 'vue';
import type { DrIconButtonEmits, DrIconButtonProps, DrIconButtonSlots } from '@/actions/components/DrIconButton/types';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(defineProps<DrIconButtonProps>(), {
  disabled: false,
  focusRing: 'outside',
});

const emit = defineEmits<DrIconButtonEmits>();

defineSlots<DrIconButtonSlots>();

const sizeClass = computed(() =>
  props.size === undefined
    ? undefined
    : `DrIconButton_size_${props.size}`,
);

function handlePointerdown(event: PointerEvent) {
  emit('pointerdown', event);
}

function handleClick(event: MouseEvent) {
  emit('click', event);
}
</script>

<template>
  <button
    :id="props.id"
    class="DrIconButton"
    :class="[$attrs.class, sizeClass]"
    type="button"
    :title="props.title"
    :disabled="props.disabled"
    :tabindex="props.tabindex"
    :aria-label="props.aria?.ariaLabel ?? props.title"
    :aria-controls="props.aria?.ariaControls"
    :aria-describedby="props.aria?.ariaDescribedBy"
    :aria-pressed="props.aria?.ariaPressed"
    :aria-expanded="props.aria?.ariaExpanded"
    :aria-haspopup="props.aria?.ariaHasPopup"
    :data-dr-focus-inset="props.focusRing === 'inside' ? '' : undefined"
    @pointerdown="handlePointerdown"
    @click="handleClick"
  >
    <slot />
  </button>
</template>

<style scoped>
  :where(.DrIconButton) {
    box-sizing: border-box;
    display: inline-flex;
    min-width: 0;
    min-height: 0;
    align-items: center;
    justify-content: center;
    margin: 0;
    padding: 0;
    border: none;
    border-radius: var(--dr-border-radius-control);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  :where(.DrIconButton:disabled) {
    cursor: var(--dr-disabled-cursor);
  }

  :where(.DrIconButton_size_small, .DrIconButton_size_medium, .DrIconButton_size_large) {
    flex: none;
    min-width: var(--dr-icon-button-size);
    min-height: var(--dr-icon-button-size);
  }

  :where(.DrIconButton_size_small) {
    --dr-icon-button-size: var(--dr-control-size-small);

    font-size: 16px;
  }

  :where(.DrIconButton_size_medium) {
    --dr-icon-button-size: var(--dr-control-size-medium);

    font-size: 20px;
  }

  :where(.DrIconButton_size_large) {
    --dr-icon-button-size: var(--dr-control-size-large);

    font-size: 24px;
  }
</style>
