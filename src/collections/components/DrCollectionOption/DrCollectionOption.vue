<script setup lang="ts" generic="T">
import { computed } from 'vue';
import DrCheckboxBase from '@/forms/components/DrCheckboxBase/DrCheckboxBase.vue';
import DrCheckIcon from '@/icons/components/DrCheckIcon/DrCheckIcon.generated.vue';
import type { DrCollectionOptionProps } from '@/collections/components/DrCollectionOption/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrCollectionOptionProps<T>>();

// Invoke the consumer slot in this row's render scope, independently of the parent loop.
function OptionContent() {
  return props.itemSlot?.({
    item: props.item,
    index: props.index,
    selected: props.selected,
    active: props.grid ? props.logicalActive : props.active,
    disabled: props.disabled,
  }) ?? props.fallback(props.item, props.index, 'listbox.option');
}

const prefix = computed(() => props.grid ? 'DrGridList' : 'DrListbox');

const classes = computed(() => {
  const name = `${prefix.value}__option`;

  return [name, {
    DrCollectionOption_active: props.active,
    DrCollectionOption_disabled: props.disabled,
    [`${name}_active`]: props.active,
    [`${name}_selected`]: props.selected,
    [`${name}_disabled`]: props.disabled,
  }];
});
</script>

<template>
  <div
    :id="props.id"
    class="DrCollectionOption"
    :class="classes"
    :role="props.grid ? 'gridcell' : 'option'"
    :aria-selected="props.selected"
    :aria-disabled="props.disabled || undefined"
    :data-dr-grid-target="props.grid ? '' : undefined"
  >
    <DrCheckboxBase
      v-if="props.multiple"
      :checked="props.selected"
      :disabled="props.disabled"
    />

    <span
      v-else
      :class="`${prefix}__indicator`"
      class="DrCollectionOption__indicator"
      aria-hidden="true"
    >
      <DrCheckIcon
        v-if="props.selected"
        :size="16"
      />
    </span>

    <div
      class="DrCollectionOption__label"
      :class="`${prefix}__label`"
    >
      <OptionContent />
    </div>
  </div>
</template>

<style scoped>
  .DrCollectionOption {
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

  .DrCollectionOption:where(:hover:not(.DrCollectionOption_disabled)) {
    background: var(--dr-color-layer-hover);
  }

  .DrCollectionOption:where([aria-selected="true"]) {
    font-weight: 600;
  }

  .DrCollectionOption_active {
    background: var(--dr-color-background-highlight);
    box-shadow: inset 2px 0 0 var(--dr-color-indicator);
  }

  .DrCollectionOption_disabled {
    cursor: var(--dr-disabled-cursor);
  }

  .DrCollectionOption__indicator {
    display: inline-flex;
    justify-content: center;
    color: var(--dr-color-text-secondary);
  }

  .DrCollectionOption__label {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .DrCollectionOption:where([aria-disabled]) .DrCollectionOption__label,
  .DrCollectionOption_disabled .DrCollectionOption__indicator {
    opacity: var(--dr-opacity-65);
  }

  @media (forced-colors: active) {
    .DrCollectionOption_active {
      outline: var(--dr-focus-width) solid Highlight;
      outline-offset: calc(-1 * var(--dr-focus-width));
      box-shadow: none;
    }

    .DrCollectionOption_disabled {
      color: GrayText;
    }
  }
</style>
