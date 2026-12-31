<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import DrChevronDownIcon from '@/icons/components/DrChevronDownIcon/DrChevronDownIcon.generated.vue';
import DrChevronUpIcon from '@/icons/components/DrChevronUpIcon/DrChevronUpIcon.generated.vue';
import type {
  DrSelectTriggerEmits,
  DrSelectTriggerExposed,
  DrSelectTriggerProps,
} from '@/forms/components/DrSelect/components/DrSelectTrigger/types';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<DrSelectTriggerProps>();
const emit = defineEmits<DrSelectTriggerEmits>();

const triggerElement = useTemplateRef<HTMLButtonElement>('triggerElement');

const triggerIcon = computed(() => (props.aria.ariaExpanded ? DrChevronUpIcon : DrChevronDownIcon));

function handleClick(event: MouseEvent) {
  emit('click', event);
}

function handleKeydown(event: KeyboardEvent) {
  emit('keydown', event);
}

function focus(options?: FocusOptions) {
  triggerElement.value?.focus(options);
}

defineExpose<DrSelectTriggerExposed>({
  get element() {
    return triggerElement.value;
  },
  focus,
});
</script>

<template>
  <button
    :id="props.id"
    ref="triggerElement"
    class="DrSelectTrigger"
    :class="$attrs.class"
    type="button"
    :role="props.aria.role"
    :disabled="props.disabled"
    :aria-label="props.labelledBy == null ? props.accessibleLabel : undefined"
    :aria-labelledby="props.labelledBy"
    :aria-expanded="props.aria.ariaExpanded"
    :aria-controls="props.aria.ariaControls"
    :aria-haspopup="props.aria.ariaHasPopup"
    :aria-activedescendant="props.aria.ariaActiveDescendant"
    :aria-invalid="props.invalid || undefined"
    :aria-describedby="props.describedBy"
    data-dr-focus-target
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <span
      :id="props.valueId"
      class="DrSelectTrigger__value"
      :class="{ DrSelectTrigger__value_placeholder: props.isPlaceholder }"
    >
      <slot />
    </span>

    <component
      :is="triggerIcon"
      class="DrSelectTrigger__chevron"
      :size="16"
    />
  </button>
</template>

<style scoped>
  .DrSelectTrigger {
    display: flex;
    align-items: center;
    width: 100%;
    min-width: 0;
    padding: var(--dr-space-small) var(--dr-space-medium);
    border: 0;
    border-radius: var(--dr-border-radius-field);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
    gap: var(--dr-space-medium);
  }

  .DrSelectTrigger:disabled {
    cursor: var(--dr-disabled-cursor);
  }

  .DrSelectTrigger__value {
    flex: 1 1 0;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .DrSelectTrigger__value_placeholder,
  .DrSelectTrigger__chevron {
    color: var(--dr-color-text-secondary);
  }

  .DrSelectTrigger__chevron {
    flex: none;
  }

  @media (forced-colors: active) {
    .DrSelectTrigger__chevron {
      color: ButtonText;
    }

    .DrSelectTrigger:disabled .DrSelectTrigger__chevron {
      color: GrayText;
    }
  }
</style>
