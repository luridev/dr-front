<script setup lang="ts" generic="T">
import { nextTick, useId, useTemplateRef } from 'vue';
import { useCollectionKeys } from '@/collections/composables/useCollectionKeys/useCollectionKeys';
import DrControl from '@/forms/components/DrControl/DrControl.vue';
import { isSameValue } from '@/forms/lib/isSameValue/isSameValue';
import type { DrRadioGroupDirection, DrRadioGroupProps, DrRadioGroupSlots } from '@/forms/components/DrRadioGroup/types';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(defineProps<DrRadioGroupProps<T>>(), {
  direction: 'row',
  disabled: false,
  state: 'normal',
});

const model = defineModel<T>({ required: true });

defineSlots<DrRadioGroupSlots<T>>();

const directionClasses = {
  row: 'DrRadioGroup_row',
  column: 'DrRadioGroup_column',
} as const satisfies Record<DrRadioGroupDirection, string>;

const getItemKey = useCollectionKeys(() => props.items);

const groupId = useId();
const inputs = useTemplateRef<Array<HTMLInputElement>>('inputs');

function getItemId(item: T) {
  return `${groupId}-${getItemKey(item)}`;
}

function isChecked(item: T) {
  return isSameValue(model.value, item);
}

async function handleChange(item: T) {
  model.value = item;

  await nextTick();

  inputs.value?.forEach((input) => {
    if (input.checked !== input.defaultChecked) {
      input.checked = input.defaultChecked;
    }
  });
}
</script>

<template>
  <DrControl
    :class="$attrs.class"
    kind="group"
    :label-position="props.labelPosition"
    :disabled="props.disabled"
    :state="props.state"
    :message="props.message"
  >
    <template #label>
      <slot name="label">
        {{ props.label }}
      </slot>
    </template>

    <template #default="slot">
      <div
        class="DrRadioGroup__group"
        :class="directionClasses[props.direction]"
        role="radiogroup"
        :aria-labelledby="slot.labelId"
        :aria-describedby="slot.describedBy"
        :aria-invalid="slot.state === 'error' || undefined"
      >
        <label
          v-for="(item, index) in props.items"
          :key="getItemKey(item)"
          class="DrRadioGroup__item"
          :class="{ DrRadioGroup__item_disabled: slot.disabled }"
          :for="getItemId(item)"
        >
          <input
            :id="getItemId(item)"
            ref="inputs"
            class="DrRadioGroup__input"
            type="radio"
            :name="groupId"
            :value="item"
            :checked="isChecked(item)"
            :disabled="slot.disabled"
            @change="() => handleChange(item)"
          />

          <span class="DrRadioGroup__label">
            <slot
              name="item"
              :item="item"
              :index="index"
              :checked="isChecked(item)"
              :disabled="slot.disabled"
            />
          </span>
        </label>
      </div>
    </template>
  </DrControl>
</template>

<style scoped>
  .DrRadioGroup__group {
    display: flex;
    max-width: 100%;
    min-width: 0;
    gap: var(--dr-space-xsmall) var(--dr-space-medium);
    color: var(--dr-color-text-primary);
  }

  .DrRadioGroup_row {
    flex-flow: row wrap;
  }

  .DrRadioGroup_column {
    flex-direction: column;
    align-items: flex-start;
  }

  .DrRadioGroup__item {
    display: inline-grid;
    align-items: first baseline;
    min-width: 0;
    padding: var(--dr-space-xsmall) 0;
    gap: var(--dr-space-small);
    color: inherit;
    cursor: pointer;
    grid-template-columns: auto minmax(0, 1fr);
    line-height: 1.3;
  }

  .DrRadioGroup__item_disabled {
    cursor: var(--dr-disabled-cursor);
  }

  .DrRadioGroup__input {
    align-self: start;
    width: 16px;
    height: 16px;
    margin: 4px 0 0;
    border-radius: 50%;
    cursor: inherit;

    @supports (accent-color: var(--dr-color-background-accent)) {
      accent-color: var(--dr-color-background-accent);
    }
  }

  .DrRadioGroup__label {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .DrRadioGroup__item:not(.DrRadioGroup__item_disabled):hover {
    color: var(--dr-color-text-secondary);

    .DrRadioGroup__input {
      @supports (accent-color: var(--dr-color-text-secondary)) {
        accent-color: var(--dr-color-text-secondary);
      }
    }
  }
</style>
