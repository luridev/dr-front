<script setup lang="ts">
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
    :class="$attrs.class"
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
</style>
