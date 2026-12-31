<script setup lang="ts">
import { inject, nextTick, useTemplateRef, watchPostEffect } from 'vue';
import { compositeTabIndexKey } from '@/collections/keys';
import DrCheckboxBase from '@/forms/components/DrCheckboxBase/DrCheckboxBase.vue';
import DrControl from '@/forms/components/DrControl/DrControl.vue';
import type { DrCheckboxProps } from '@/forms/components/DrCheckbox/types';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(defineProps<DrCheckboxProps>(), {
  labelPosition: 'right',
  disabled: false,
  indeterminate: false,
  state: 'normal',
});

const model = defineModel<boolean>({
  required: true,
});

const input = useTemplateRef<HTMLInputElement>('input');
const compositeTabIndex = inject(compositeTabIndexKey, undefined);

function syncInput() {
  if (input.value !== null) {
    input.value.checked = model.value;
    input.value.indeterminate = props.indeterminate;
  }
}

watchPostEffect(syncInput);

async function handleChange() {
  if (input.value === null) {
    return;
  }

  model.value = input.value.checked;

  // Native activation clears indeterminate even if the parent keeps both values unchanged.
  await nextTick();
  syncInput();
}
</script>

<template>
  <DrControl
    :label-position="props.labelPosition"
    :disabled="props.disabled"
    :state="props.state"
    :message="props.message"
    class="DrCheckbox__wrapper"
    :class="$attrs.class"
  >
    <template #label>
      <slot name="label">
        {{ props.label }}
      </slot>
    </template>

    <template #default="slot">
      <span class="DrCheckbox__field">
        <input
          :id="slot.id"
          ref="input"
          :tabindex="compositeTabIndex"
          class="DrCheckbox"
          type="checkbox"
          :checked="model"
          :disabled="slot.disabled"
          :aria-invalid="slot.state === 'error' || undefined"
          :aria-describedby="slot.describedBy"
          @change="handleChange"
        />

        <DrCheckboxBase
          class="DrCheckbox__indicator"
          :checked="model"
          :indeterminate="props.indeterminate"
        />
      </span>
    </template>
  </DrControl>
</template>

<style scoped>
  .DrCheckbox__wrapper {
    padding: var(--dr-space-small) 0;
  }

  .DrCheckbox__field {
    position: relative;
    display: inline-flex;
    flex: none;
  }

  .DrCheckbox {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--dr-border-radius-control);
    appearance: none;
    background: transparent;
    cursor: pointer;
    transition: outline-color 0.15s ease;
  }

  .DrCheckbox:disabled {
    cursor: var(--dr-disabled-cursor);
  }

  .DrCheckbox[aria-invalid='true'] + .DrCheckbox__indicator {
    border-color: var(--dr-color-border-danger);
  }
</style>
