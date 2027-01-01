<script setup lang="ts">
import { computed, inject, useId, useTemplateRef } from 'vue';
import DrIconButton from '@/actions/components/DrIconButton/DrIconButton.vue';
import { compositeTabIndexKey } from '@/collections/keys';
import { useDrTranslation } from '@/configuration/composables/useDrTranslation/useDrTranslation';
import { useDrInputEditor } from '@/forms/components/DrInput/composables/useDrInputEditor/useDrInputEditor';
import { inputDefaults } from '@/forms/components/DrInputBase/config';
import { bindInputEvent } from '@/forms/lib/bindInputEvent/bindInputEvent';
import { isPasteOverMaxLength } from '@/forms/lib/isPasteOverMaxLength/isPasteOverMaxLength';
import { normalizeMaxLength } from '@/forms/lib/normalizeMaxLength/normalizeMaxLength';
import { resolveClearButtonAriaLabel } from '@/forms/lib/resolveClearButtonAriaLabel/resolveClearButtonAriaLabel';
import DrCloseIcon from '@/icons/components/DrCloseIcon/DrCloseIcon.generated.vue';
import { isComposingKey } from '@/keyboard/lib/isComposingKey/isComposingKey';
import type {
  DrInputBaseEmits,
  DrInputBaseExposed,
  DrInputBaseProps,
  DrInputBaseSlots,
} from '@/forms/components/DrInputBase/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrInputBaseProps>(), inputDefaults);
const emit = defineEmits<DrInputBaseEmits>();
const [model, { trim }] = defineModel<string, 'trim'>({ required: true });
defineSlots<DrInputBaseSlots>();

const compositeTabIndex = inject(compositeTabIndexKey, undefined);

const emitClick = bindInputEvent('click', emit);
const emitPointerdown = bindInputEvent('pointerdown', emit);
const emitFocus = bindInputEvent('focus', emit);
const emitBlur = bindInputEvent('blur', emit);
const emitWheel = bindInputEvent('wheel', emit);
const emitCompositionStart = bindInputEvent('compositionstart', emit);

const t = useDrTranslation();
const generatedId = useId();
const inputId = computed(() => props.id ?? generatedId);
const inputElement = useTemplateRef<HTMLInputElement>('inputElement');

const maxLength = computed(() => normalizeMaxLength(props.maxLength));

const isClearButtonVisible = computed(() =>
  props.clearable && model.value !== '' && !props.disabled && !props.readonly,
);

const clearButtonAriaLabel = computed(() =>
  resolveClearButtonAriaLabel(t, props.aria?.ariaLabel, props.aria?.clearButtonAriaLabel),
);

const editor = useDrInputEditor({
  input: inputElement,
  model,
  trim,
  readonly: () => props.readonly || props.disabled,
});

const { inputMode: editorInputMode, getInputValue } = editor;

function handleInput(event: InputEvent): void {
  editor.handleInput?.(event);
  emit('input', event);
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && event.repeat && !isComposingKey(event)) {
    event.preventDefault();
  }

  emit('keydown', event);
}

function handleChange() {
  const element = inputElement.value;

  if (trim && element !== null) {
    element.value = element.value.trim();
  }
}

function handleCompositionEnd(event: CompositionEvent) {
  editor.handleCompositionEnd?.();
  emit('compositionend', event);
}

function handlePaste(event: ClipboardEvent) {
  if (props.disabled || props.readonly || maxLength.value == null || !isPasteOverMaxLength(event, maxLength.value)) {
    return;
  }

  event.preventDefault();
  emit('limitExceeded', maxLength.value);
}

function handleClear() {
  if (props.disabled || props.readonly) {
    return;
  }

  model.value = '';
  focus();
}

function focus(options?: FocusOptions) {
  inputElement.value?.focus(options);
}

function setCaretToEnd() {
  const element = inputElement.value;

  if (element?.selectionStart == null) {
    return;
  }

  const caretPosition = element.value.length;

  element.setSelectionRange(caretPosition, caretPosition);
}

defineExpose<DrInputBaseExposed>({
  get element() {
    return inputElement.value;
  },
  focus,
  setCaretToEnd,
});
</script>

<template>
  <div
    class="DrInput__layout"
    :class="$attrs.class"
  >
    <slot
      name="start"
      :input-id="inputId"
    />

    <input
      :id="inputId"
      ref="inputElement"
      :tabindex="compositeTabIndex"
      :value="getInputValue?.() ?? model"
      class="DrInput"
      :class="{ DrInput_clearable: isClearButtonVisible }"
      :type="props.type"
      :inputmode="props.inputMode ?? editorInputMode"
      :enterkeyhint="props.enterKeyHint"
      :spellcheck="props.spellCheck"
      :autocapitalize="props.autoCapitalize"
      :autocorrect="props.autoCorrect"
      :placeholder="props.placeholder"
      :maxlength="maxLength"
      :disabled="props.disabled"
      :readonly="props.readonly"
      :autocomplete="props.autocomplete"
      :role="props.aria?.role"
      :aria-valuemin="props.aria?.ariaValueMin"
      :aria-valuemax="props.aria?.ariaValueMax"
      :aria-valuenow="props.aria?.ariaValueNow"
      :aria-valuetext="props.aria?.ariaValueText"
      :aria-invalid="props.aria?.ariaInvalid || undefined"
      :aria-label="props.aria?.ariaLabel"
      :aria-labelledby="props.aria?.ariaLabelledBy"
      :aria-describedby="props.aria?.ariaDescribedBy"
      :aria-controls="props.aria?.ariaControls"
      :aria-expanded="props.aria?.ariaExpanded"
      :aria-haspopup="props.aria?.ariaHasPopup"
      :aria-activedescendant="props.aria?.ariaActiveDescendant"
      :aria-autocomplete="props.aria?.ariaAutocomplete"
      data-dr-focus-target
      @click="emitClick"
      @pointerdown="emitPointerdown"
      @input="handleInput"
      @change="handleChange"
      @compositionstart="emitCompositionStart"
      @compositionend="handleCompositionEnd"
      @focus="emitFocus"
      @blur="emitBlur"
      @paste="handlePaste"
      @keydown="handleKeydown"
      @wheel="emitWheel"
    />

    <DrIconButton
      v-if="isClearButtonVisible"
      class="DrInput__clearButton"
      :title="clearButtonAriaLabel"
      :aria="{ ariaControls: inputId }"
      focus-ring="inside"
      @pointerdown.prevent
      @click="handleClear"
    >
      <DrCloseIcon :size="20" />
    </DrIconButton>

    <slot
      name="end"
      :input-id="inputId"
    />
  </div>
</template>

<style scoped>
  .DrInput__layout {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    min-width: 0;
    align-items: center;
    align-self: stretch;
    overflow-wrap: anywhere;
  }

  .DrInput {
    box-sizing: content-box;
    flex: 1 1 0;
    width: auto;
    min-width: 1em;
    padding: var(--dr-space-small) var(--dr-space-medium);
    border: none;
    background: transparent;
    color: inherit;
    font: inherit;
  }

  .DrInput_clearable {
    padding-inline-end: 0;
  }

  .DrInput:disabled {
    cursor: var(--dr-disabled-cursor);
  }

  .DrInput::placeholder {
    color: var(--dr-color-text-secondary);
    opacity: 1;
  }

  .DrInput__clearButton {
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    flex: 0 0 auto;
    align-self: stretch;
    align-items: center;
    justify-content: center;
    margin: 0;
    padding: var(--dr-space-small) var(--dr-space-small) var(--dr-space-small) var(--dr-space-xsmall);
    border: none;
    border-radius: 0;
    background: transparent;
    color: var(--dr-color-text-secondary);
    cursor: pointer;
  }

  .DrInput__clearButton:focus-visible {
    outline: none;
  }

  .DrInput__clearButton:focus-visible::after {
    position: absolute;
    width: 20px;
    height: 20px;
    border-radius: var(--dr-border-radius-control);
    outline: var(--dr-focus-width) solid var(--dr-color-focus);
    outline-offset: var(--dr-focus-offset);
    content: '';
    pointer-events: none;
  }

  .DrInput__clearButton:enabled:hover {
    background-color: var(--dr-color-layer-hover);
    color: var(--dr-color-text-primary);
  }

  :active > .DrInput__clearButton:enabled:active {
    background-color: var(--dr-color-layer-active);
    color: var(--dr-color-text-primary);
  }

  @media (forced-colors: active) {
    .DrInput__clearButton:focus-visible::after {
      outline-color: CanvasText;
    }
  }
</style>
