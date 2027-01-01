<script setup lang="ts">
import { inject, onBeforeMount, onBeforeUnmount, onBeforeUpdate } from 'vue';
import { menuScopeKey } from '@/collections/keys';
import type { DrMenuItemEmits, DrMenuItemProps, DrMenuItemSlots } from '@/collections/components/DrMenuItem/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrMenuItemProps>();
const emit = defineEmits<DrMenuItemEmits>();
defineSlots<DrMenuItemSlots>();

const scope = inject(menuScopeKey);

if (scope == null) {
  throw new Error('DrMenuItem requires the item slot of DrMenu.');
}

// The slot can change a label or toggle a command without updating DrMenu itself.
onBeforeMount(scope.scheduleUpdate);
onBeforeUpdate(scope.scheduleUpdate);
onBeforeUnmount(scope.scheduleUpdate);

function handleClick(event: MouseEvent) {
  if (event.defaultPrevented || scope == null) {
    return;
  }

  // WebKit can leave focus outside a button activated by a pointer.
  if (event.currentTarget instanceof HTMLButtonElement) {
    event.currentTarget.focus({ preventScroll: true });
  }

  if (scope.disabled) {
    event.preventDefault();
    event.stopPropagation();

    return;
  }

  scope.connection?.close();
  emit('invoke');
}
</script>

<template>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
    class="DrMenuItem"
    :class="$attrs.class"
    :aria-disabled="scope.disabled || undefined"
    :aria-label="props.aria?.ariaLabel"
    :aria-labelledby="props.aria?.ariaLabelledBy"
    :aria-describedby="props.aria?.ariaDescribedBy"
    data-dr-menu-command
    data-dr-focus-inset
    @click="handleClick"
  >
    <slot />

    <span
      v-if="scope.disabled"
      class="DrMenuItem__unavailable"
      aria-hidden="true"
    ></span>
  </button>
</template>

<style scoped>
  :where(.DrMenuItem) {
    display: flex;
    width: 100%;
    min-height: var(--dr-control-size-medium);
    align-items: center;
    gap: var(--dr-space-small);
    padding: var(--dr-space-small) var(--dr-space-medium);
    border: none;
    border-radius: var(--dr-border-radius-control);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    overflow-wrap: anywhere;
    cursor: pointer;
  }

  .DrMenuItem:where(:hover:not([aria-disabled])) {
    background: var(--dr-color-layer-hover);
  }

  .DrMenuItem:focus {
    background: var(--dr-color-background-highlight);
  }

  .DrMenuItem[aria-disabled] {
    color: var(--dr-color-text-secondary);
    cursor: var(--dr-disabled-cursor);
  }

  .DrMenuItem__unavailable {
    display: grid;
    flex: none;
    width: 12px;
    height: 12px;
    align-items: center;
    margin-inline-start: auto;
    border: 1px solid currentcolor;
    border-radius: 50%;
  }

  .DrMenuItem__unavailable::after {
    border-top: 1px solid currentcolor;
    content: '';
    transform: rotate(45deg);
  }

  @media (forced-colors: active) {
    .DrMenuItem[aria-disabled] {
      color: GrayText;
    }
  }
</style>
