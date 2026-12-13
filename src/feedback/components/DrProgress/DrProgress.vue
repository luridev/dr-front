<script setup lang="ts">
import { computed } from 'vue';
import { isFiniteNumber } from '@/numbers/lib/isFiniteNumber/isFiniteNumber';
import type { DrProgressProps } from '@/feedback/components/DrProgress/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrProgressProps>(), {
  max: 100,
  size: 'medium',
  state: 'normal',
});

const maximum = computed(() => isFiniteNumber(props.max) && props.max > 0 ? props.max : undefined);

const value = computed(() => {
  if (maximum.value === undefined || !isFiniteNumber(props.value)) {
    return undefined;
  }

  return Math.min(maximum.value, Math.max(0, props.value));
});

const progressClasses = computed(() => [
  `DrProgress_size_${props.size}`,
  `DrProgress_state_${props.state}`,
  { DrLoadingGlint: value.value === undefined },
]);
</script>

<template>
  <progress
    class="DrProgress"
    :class="[progressClasses, $attrs.class]"
    :aria-label="props.aria.ariaLabel"
    :max="maximum"
    :value="value"
  ></progress>
</template>

<style scoped>
  .DrProgress {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    overflow: hidden;
    appearance: none;
    border: 0;
    border-radius: var(--dr-border-radius-medium);
    background-color: transparent;
    box-shadow: inset 0 0 0 1px var(--dr-progress-fill);
  }

  .DrProgress_state_normal {
    --dr-progress-fill: var(--dr-color-background-progress-fill);
  }

  .DrProgress_state_warning {
    --dr-progress-fill: var(--dr-color-background-progress-fill-warning);
  }

  .DrProgress_state_danger {
    --dr-progress-fill: var(--dr-color-background-progress-fill-danger);
  }

  .DrProgress_size_small {
    block-size: 8px;
  }

  .DrProgress_size_medium {
    block-size: 12px;
  }

  .DrProgress_size_large {
    block-size: 16px;
  }

  .DrProgress::-webkit-progress-bar {
    background: transparent;
  }

  .DrProgress::-webkit-progress-value {
    background-color: var(--dr-progress-fill);
  }

  .DrProgress::-moz-progress-bar {
    background-color: var(--dr-progress-fill);
  }

  .DrProgress:indeterminate {
    --dr-loading-glint-color: var(--dr-progress-fill);
  }

  .DrProgress:indeterminate::-moz-progress-bar {
    background: transparent;
  }

  @media (prefers-reduced-motion: reduce) {
    .DrProgress:indeterminate {
      background-image: radial-gradient(circle, var(--dr-progress-fill) 2px, transparent 2.5px);
      background-repeat: repeat-x;
      background-size: 8px 100%;
    }
  }

  @media (forced-colors: active) {
    .DrProgress {
      --dr-progress-fill: CanvasText;

      border: 1px solid CanvasText;
      background-color: Canvas;
      box-shadow: none;
    }

    .DrProgress:indeterminate {
      border-style: dashed;
      background-image: none;
    }
  }
</style>
