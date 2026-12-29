<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import { DrSettingsIcon } from '@/icons';
import { DrIconButton } from '@/index';
import type { DrIconButtonExposed } from '@/index';

defineOptions({ inheritAttrs: false });

const trigger = useTemplateRef<DrIconButtonExposed>('trigger');
const events = ref<Array<string>>([]);

const eventLog = computed(() => events.value.join(' '));

function handleEvent(event: Event) {
  events.value.push(event.currentTarget === trigger.value?.element ? event.type : 'unexpected-target');

  if (event.cancelable) {
    event.preventDefault();
  }
}

function focusTrigger() {
  trigger.value?.focus({ preventScroll: true });
}
</script>

<template>
  <button
    type="button"
    @click="focusTrigger"
  >
    Focus trigger
  </button>

  <DrIconButton
    id="icon-trigger"
    ref="trigger"
    title="Settings"
    @click="handleEvent"
    @pointerdown="handleEvent"
    @keydown="handleEvent"
    @focus="handleEvent"
    @blur="handleEvent"
  >
    <DrSettingsIcon />
  </DrIconButton>

  <output aria-label="Trigger events">{{ eventLog }}</output>
</template>
