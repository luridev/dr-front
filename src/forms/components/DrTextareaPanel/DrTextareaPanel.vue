<script setup lang="ts">
import { computed } from 'vue';
import { useDrConfig } from '@/configuration/composables/useDrConfig/useDrConfig';
import { characterCounterDisplayThreshold } from '@/forms/components/DrTextareaPanel/config';
import type { DrTextareaPanelProps } from '@/forms/components/DrTextareaPanel/types';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(defineProps<DrTextareaPanelProps>(), {
  showCounter: true,
});

const config = useDrConfig();
const locale = computed(() => config.value.locale);
const numberFormat = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 0 }));

const counter = computed(() => {
  if (!props.showCounter || props.maxLength == null) {
    return undefined;
  }

  return {
    text: `${numberFormat.value.format(props.textLength)} / ${numberFormat.value.format(props.maxLength)}`,
    hidden: props.textLength < props.maxLength * characterCounterDisplayThreshold,
  };
});
</script>

<template>
  <div
    class="DrTextareaPanel"
    :class="$attrs.class"
  >
    <slot />

    <div class="DrTextareaPanel__footer">
      <div class="DrTextareaPanel__actions">
        <slot name="actions" />
      </div>

      <span
        v-if="counter"
        class="DrTextareaPanel__counter"
        :class="{ DrTextareaPanel__counter_hidden: counter.hidden }"
        aria-hidden="true"
      >
        {{ counter.text }}
      </span>
    </div>
  </div>
</template>

<style scoped>
  .DrTextareaPanel {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
  }

  .DrTextareaPanel__footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--dr-space-xsmall) var(--dr-space-small);
    min-width: 0;
    padding: 0 var(--dr-space-small) var(--dr-space-small);
  }

  .DrTextareaPanel__actions {
    display: flex;
    flex: 0 1 auto;
    flex-wrap: wrap;
    gap: var(--dr-space-xsmall);
    min-width: 0;
  }

  .DrTextareaPanel__counter {
    margin-inline-start: auto;
    color: var(--dr-color-text-secondary);
    font-size: var(--dr-font-size-small);
    font-variant-numeric: tabular-nums;
    text-align: end;
    overflow-wrap: anywhere;
  }

  .DrTextareaPanel__counter_hidden {
    visibility: hidden;
  }
</style>
