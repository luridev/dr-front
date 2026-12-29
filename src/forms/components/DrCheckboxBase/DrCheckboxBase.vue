<script setup lang="ts">
import { computed } from 'vue';
import type { DrCheckboxBaseProps } from '@/forms/components/DrCheckboxBase/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrCheckboxBaseProps>();

const rootClasses = computed(() => ({
  DrCheckboxBase_checked: props.checked,
  DrCheckboxBase_indeterminate: props.indeterminate,
  DrCheckboxBase_disabled: props.disabled,
}));
</script>

<template>
  <span
    class="DrCheckboxBase"
    :class="[rootClasses, $attrs.class]"
    aria-hidden="true"
  ></span>
</template>

<style scoped>
  .DrCheckboxBase {
    display: inline-grid;
    flex: none;
    place-content: center;
    width: 20px;
    height: 20px;
    box-sizing: border-box;
    border: 1px solid var(--dr-color-border-control);
    border-radius: var(--dr-border-radius-control);
    background: var(--dr-color-background-primary);
    color: var(--dr-color-text-accent);
    pointer-events: none;
    transition:
      background-color 0.15s ease,
      border-color 0.15s ease;
  }

  .DrCheckboxBase_disabled {
    opacity: var(--dr-opacity-65);
  }

  .DrCheckboxBase_checked,
  .DrCheckboxBase_indeterminate {
    border-color: var(--dr-color-border-accent);
    background: var(--dr-color-background-accent);
  }

  .DrCheckboxBase::before {
    width: 10px;
    height: 6px;
    border-bottom: 2px solid currentcolor;
    border-left: 2px solid currentcolor;
    content: '';
    transform: translateY(-1px) rotate(-45deg) scale(0);
    transition: transform 0.1s ease;
  }

  .DrCheckboxBase_checked::before {
    transform: translateY(-1px) rotate(-45deg) scale(1);
  }

  .DrCheckboxBase_indeterminate::before {
    content: none;
  }

  .DrCheckboxBase_indeterminate::after {
    width: 10px;
    border-bottom: 2px solid currentcolor;
    content: '';
  }
</style>
