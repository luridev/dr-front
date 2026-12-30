<script setup lang="ts">
import { useTemplateRef } from 'vue';
import type { TestTriggerProps } from '@/overlays/components/DrDropdown/DrDropdownLifecycle/types.support';

defineOptions({ inheritAttrs: false });

const props = defineProps<TestTriggerProps>();
const button = useTemplateRef<HTMLButtonElement>('button');

function handleClick(event: MouseEvent) {
  if (event.altKey) {
    event.preventDefault();
  }
}

defineExpose({
  get element() {
    return button.value;
  },
});
</script>

<template>
  <span aria-hidden="true">·</span>

  <!-- Simulate a third-party component forwarding the DOM binding to a replaceable native button. -->
  <button
    v-if="props.available"
    :key="props.version"
    ref="button"
    type="button"
    :disabled="props.disabled"
    v-bind="$attrs"
    @click.capture="handleClick"
  >
    Open panel
  </button>
</template>
