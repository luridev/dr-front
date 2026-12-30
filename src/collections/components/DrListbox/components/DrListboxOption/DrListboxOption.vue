<script setup lang="ts" generic="T">
import { computed } from 'vue';
import DrCheckboxBase from '@/forms/components/DrCheckboxBase/DrCheckboxBase.vue';
import DrCheckIcon from '@/icons/components/DrCheckIcon/DrCheckIcon.generated.vue';
import type { DrListboxOptionProps } from '@/collections/components/DrListbox/components/DrListboxOption/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrListboxOptionProps<T>>();

// Invoke the consumer slot in this row's render scope, independently of the parent loop.
function OptionContent() {
  return props.itemSlot?.({
    item: props.item,
    index: props.index,
    selected: props.selected,
    active: props.active,
    disabled: props.disabled,
  }) ?? props.fallback(props.item, props.index, 'listbox.option');
}

const classes = computed(() => ({
  DrListbox__option_active: props.active,
  DrListbox__option_selected: props.selected,
  DrListbox__option_disabled: props.disabled,
}));
</script>

<template>
  <div
    :id="props.id"
    class="DrListbox__option"
    :class="classes"
    role="option"
    :aria-selected="props.selected"
    :aria-disabled="props.disabled || undefined"
  >
    <DrCheckboxBase
      v-if="props.multiple"
      :checked="props.selected"
      :disabled="props.disabled"
    />

    <span
      v-else
      class="DrListbox__indicator"
      aria-hidden="true"
    >
      <DrCheckIcon
        v-if="props.selected"
        :size="16"
      />
    </span>

    <div class="DrListbox__label">
      <OptionContent />
    </div>
  </div>
</template>

<style scoped>
  .DrListbox__option {
    display: grid;
    box-sizing: border-box;
    min-width: 0;
    min-height: 40px;
    padding: var(--dr-space-small) var(--dr-space-medium);
    border-radius: var(--dr-border-radius-control);
    cursor: pointer;
    grid-template-columns: 20px minmax(0, 1fr);
    align-items: center;
    gap: var(--dr-space-medium);
  }

  .DrListbox__option:where(:hover:not([aria-disabled])) {
    background: var(--dr-color-layer-hover);
  }

  .DrListbox__option_selected {
    font-weight: 600;
  }

  .DrListbox__option_active {
    background: var(--dr-color-background-highlight);
    box-shadow: inset 2px 0 0 var(--dr-color-indicator);
  }

  .DrListbox__option_disabled {
    cursor: var(--dr-disabled-cursor);
  }

  .DrListbox__indicator {
    display: inline-flex;
    justify-content: center;
    color: var(--dr-color-text-secondary);
  }

  .DrListbox__label {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .DrListbox__option_disabled .DrListbox__label,
  .DrListbox__option_disabled .DrListbox__indicator {
    opacity: var(--dr-opacity-65);
  }

  @media (forced-colors: active) {
    .DrListbox__option_active {
      outline: var(--dr-focus-width) solid Highlight;
      outline-offset: calc(-1 * var(--dr-focus-width));
      box-shadow: none;
    }

    .DrListbox__option_disabled {
      color: GrayText;
    }
  }
</style>
