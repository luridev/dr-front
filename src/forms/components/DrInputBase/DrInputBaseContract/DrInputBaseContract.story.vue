<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { DrInput, DrInputBase } from '@/index';
import type { DrInputBaseContractProps } from '@/forms/components/DrInputBase/DrInputBaseContract/types.support';
import type { DrInputBaseExposed } from '@/index';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrInputBaseContractProps>(), { mirrorLabel: 'Mirror' });
const editor = useTemplateRef<DrInputBaseExposed>('editor');
const nextButton = useTemplateRef<HTMLButtonElement>('nextButton');
const value = ref('City');
const blurValue = ref('');
const events = ref<Array<string>>([]);
const attempts = ref<Array<string>>([]);

const ignoredAttrs = {
  role: 'switch',
  'aria-expanded': 'true',
  'data-ignored': 'unexpected',
  style: 'color: red',
  onMousedown: handleEvent,
};

function handleEvent(event: Event) {
  events.value.push(event.currentTarget === editor.value?.element ? event.type : 'unexpected target');

  if (event.type === 'wheel' || (event instanceof KeyboardEvent && event.key === 'x')) {
    event.preventDefault();
  }
}

function handleUpdate(text: string) {
  attempts.value.push(text);

  if (!props.reject) {
    value.value = text;

    if (props.autoAdvance && text.length === 4) {
      nextButton.value?.focus();
    }
  }
}

function handleBlur(event: FocusEvent) {
  if (event.currentTarget === editor.value?.element) {
    handleEvent(event);
  }

  if (event.currentTarget instanceof HTMLInputElement) {
    blurValue.value = event.currentTarget.value;
  }
}

function focusEnd() {
  editor.value?.focus({ preventScroll: true });
  editor.value?.setCaretToEnd();
}
</script>

<template>
  <DrInputBase
    v-bind="ignoredAttrs"
    :id="props.inputId"
    ref="editor"
    :class="props.inputClass"
    :type="props.type"
    :model-value="value"
    :disabled="props.disabled"
    :readonly="props.readonly"
    :aria="props.aria"
    @update:model-value="handleUpdate"
    @click="handleEvent"
    @pointerdown="handleEvent"
    @focus="handleEvent"
    @blur="handleBlur"
    @input="handleEvent"
    @compositionstart="handleEvent"
    @compositionend="handleEvent"
    @wheel="handleEvent"
    @keydown="handleEvent"
  >
    <template #start="start">
      <label :for="start.inputId">Location</label>
    </template>

    <template #end="end">
      <button
        ref="nextButton"
        type="button"
        :aria-controls="end.inputId"
        @click="focusEnd"
      >
        End
      </button>
    </template>
  </DrInputBase>

  <DrInput
    v-bind="ignoredAttrs"
    :class="props.inputClass"
    :model-value="value"
    :label="props.mirrorLabel"
    state="error"
    :message="props.message"
    :aria="props.mirrorAria"
    @update:model-value="handleUpdate"
    @blur="handleBlur"
  />

  <p id="location-name">Destination</p>

  <p id="location-hint">Enter a city</p>

  <p data-testid="events">{{ events.join(' ') }}</p>

  <p data-testid="attempts">{{ JSON.stringify(attempts) }}</p>

  <p data-testid="blur-value">{{ blurValue }}</p>
</template>
