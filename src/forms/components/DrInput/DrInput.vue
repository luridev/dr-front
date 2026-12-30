<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { useDrTranslation } from '@/configuration/composables/useDrTranslation/useDrTranslation';
import DrControl from '@/forms/components/DrControl/DrControl.vue';
import DrInputLabel from '@/forms/components/DrInput/DrInputLabel/DrInputLabel.vue';
import { inputDefaults } from '@/forms/components/DrInputBase/config';
import DrInputBase from '@/forms/components/DrInputBase/DrInputBase.vue';
import { bindInputEvent } from '@/forms/lib/bindInputEvent/bindInputEvent';
import { resolveClearButtonAriaLabel } from '@/forms/lib/resolveClearButtonAriaLabel/resolveClearButtonAriaLabel';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type { ControlState } from '@/forms/components/DrControl/types';
import type { DrInputAria, DrInputEmits, DrInputExposed, DrInputProps } from '@/forms/components/DrInput/types';
import type { DrInputBaseExposed } from '@/forms/components/DrInputBase/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrInputProps>(), {
  ...inputDefaults,
  state: 'normal',
});

const emit = defineEmits<DrInputEmits>();
const [model, { trim }] = defineModel<string, 'trim'>({ required: true });
const editorModifiers = trim ? { trim } : {};

const emitFocus = bindInputEvent('focus', emit);
const emitBlur = bindInputEvent('blur', emit);
const emitKeydown = bindInputEvent('keydown', emit);
const emitWheel = bindInputEvent('wheel', emit);
const emitLimitExceeded = bindInputEvent('limitExceeded', emit);

const editor = useTemplateRef<DrInputBaseExposed>('editor');
const t = useDrTranslation();

const clearButtonAriaLabel = computed(() => {
  const label = isNonBlankString(props.label) ? props.label : props.aria?.ariaLabel;

  return resolveClearButtonAriaLabel(t, label, props.aria?.clearButtonAriaLabel);
});

function getInputAria(state: ControlState, describedBy?: string): DrInputAria {
  const aria = props.aria;
  const ids = new Set(aria?.ariaDescribedBy?.match(/\S+/gu));

  if (describedBy != null) {
    ids.add(describedBy);
  }

  return {
    role: aria?.role,
    ariaValueMin: aria?.ariaValueMin,
    ariaValueMax: aria?.ariaValueMax,
    ariaValueNow: aria?.ariaValueNow,
    ariaValueText: aria?.ariaValueText,
    ariaLabel: aria?.ariaLabel,
    ariaLabelledBy: aria?.ariaLabelledBy,
    ariaControls: aria?.ariaControls,
    ariaInvalid: aria?.ariaInvalid ?? state === 'error',
    ariaDescribedBy: ids.size > 0 ? [...ids].join(' ') : undefined,
    clearButtonAriaLabel: clearButtonAriaLabel.value,
  };
}

defineExpose<DrInputExposed>({
  focus: (options) => editor.value?.focus(options),
  setCaretToEnd: () => editor.value?.setCaretToEnd(),
});
</script>

<template>
  <DrControl
    :class="$attrs.class"
    :label-position="props.labelPosition"
    :disabled="props.disabled"
    :state="props.state"
    :message="props.message"
    bordered
  >
    <template #label>
      <DrInputLabel v-if="$slots.label">
        <slot name="label">
          {{ props.label }}
        </slot>
      </DrInputLabel>

      <template v-else>{{ props.label }}</template>
    </template>

    <template #default="field">
      <DrInputBase
        :id="field.id"
        ref="editor"
        v-model="model"
        :model-modifiers="editorModifiers"
        :type="props.type"
        :input-mode="props.inputMode"
        :enter-key-hint="props.enterKeyHint"
        :spell-check="props.spellCheck"
        :auto-capitalize="props.autoCapitalize"
        :auto-correct="props.autoCorrect"
        :placeholder="props.placeholder"
        :max-length="props.maxLength"
        :disabled="field.disabled"
        :readonly="props.readonly"
        :clearable="props.clearable"
        :autocomplete="props.autocomplete"
        :aria="getInputAria(field.state, field.describedBy)"
        @focus="emitFocus"
        @blur="emitBlur"
        @limit-exceeded="emitLimitExceeded"
        @keydown="emitKeydown"
        @wheel="emitWheel"
      >
        <template #start="{ inputId }">
          <slot
            name="start"
            :input-id="inputId"
          />
        </template>

        <template #end="{ inputId }">
          <slot
            name="end"
            :input-id="inputId"
          />
        </template>
      </DrInputBase>
    </template>
  </DrControl>
</template>
