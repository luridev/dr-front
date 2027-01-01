<script setup lang="ts" generic="T">
import { computed, provide, ref, toRaw, useId, useTemplateRef } from 'vue';
import DrListbox from '@/collections/components/DrListbox/DrListbox.vue';
import { useCollectionKeys } from '@/collections/composables/useCollectionKeys/useCollectionKeys';
import { listboxFieldKey } from '@/collections/keys';
import { useDrTranslation } from '@/configuration/composables/useDrTranslation/useDrTranslation';
import DrControl from '@/forms/components/DrControl/DrControl.vue';
import { inputDefaults } from '@/forms/components/DrInputBase/config';
import DrInputBase from '@/forms/components/DrInputBase/DrInputBase.vue';
import { bindInputEvent } from '@/forms/lib/bindInputEvent/bindInputEvent';
import { resolveClearButtonAriaLabel } from '@/forms/lib/resolveClearButtonAriaLabel/resolveClearButtonAriaLabel';
import DrDropdown from '@/overlays/components/DrDropdown/DrDropdown.vue';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type {
  DrAutocompleteEmits, DrAutocompleteExposed, DrAutocompleteOption, DrAutocompleteProps, DrAutocompleteSlots,
} from '@/forms/components/DrAutocomplete/types';
import type { DrDropdownExposed, DropdownTrigger } from '@/overlays/components/DrDropdown/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrAutocompleteProps<T>>(), {
  clearable: inputDefaults.clearable,
  spellCheck: inputDefaults.spellCheck,
  autocomplete: 'off',
});

const emit = defineEmits<DrAutocompleteEmits>();
const [model, { trim }] = defineModel<string, 'trim'>({ required: true });
const slots = defineSlots<DrAutocompleteSlots<T>>();
const editorModifiers = trim ? { trim } : {};
const anchor = useTemplateRef<HTMLElement>('anchor');
const dropdown = useTemplateRef<DrDropdownExposed>('dropdown');
const open = ref(false);
const labelId = useId();
const t = useDrTranslation();
let editorFocused = false;

// Both external changes and edits that leave the accepted string unchanged (e.g. .trim) end navigation.
const edits = ref(0);
provide(listboxFieldKey, { resetOn: [model, edits] });

// Keep the source index and allow any T, including null and undefined, as a suggestion.
const options = computed(() => props.items.map((item, index) => ({ item, index })));
const keyOf = useCollectionKeys(() => props.items.map((item) => toRaw(item)));

function optionKey({ item }: DrAutocompleteOption<T>) {
  return props.itemKey == null ? keyOf(toRaw(item)) : props.itemKey(item);
}

function isDisabled({ item }: DrAutocompleteOption<T>) {
  return props.itemDisabled?.(item) === true;
}

const matches = computed(() => {
  const query = model.value;

  if (query === '') {
    return options.value;
  }

  const search = props.search;

  if (search != null) {
    return options.value.filter(({ item }) => search(item, query));
  }

  const term = query.toLocaleLowerCase();

  return options.value.filter(({ item }) => props.itemText(item).toLocaleLowerCase().includes(term));
});

const unavailable = computed(() => props.disabled || props.readonly || matches.value.length === 0);
const emitLimitExceeded = bindInputEvent('limitExceeded', emit);
const emitWheel = bindInputEvent('wheel', emit);

function hasLabel() {
  return slots.label != null || isNonBlankString(props.label);
}

function listAria() {
  const aria = props.aria;

  return {
    ariaLabel: aria?.ariaLabel ?? props.placeholder,
    ariaLabelledBy: aria?.ariaLabelledBy ?? (hasLabel() && !isNonBlankString(aria?.ariaLabel) ? labelId : undefined),
  };
}

function inputAria(native: DropdownTrigger['native'], describedBy?: string) {
  const aria = props.aria;
  const ids = new Set(aria?.ariaDescribedBy?.match(/\S+/gu));

  if (describedBy != null) {
    ids.add(describedBy);
  }

  const label = isNonBlankString(props.label) ? props.label : aria?.ariaLabel;

  return {
    ...native.aria,
    ariaLabel: aria?.ariaLabel,
    ariaLabelledBy: aria?.ariaLabelledBy,
    ariaInvalid: aria?.ariaInvalid ?? props.state === 'error',
    ariaDescribedBy: ids.size > 0 ? [...ids].join(' ') : undefined,
    clearButtonAriaLabel: resolveClearButtonAriaLabel(t, label, aria?.clearButtonAriaLabel),
  };
}

function handleFocus(event: FocusEvent) {
  editorFocused = true;
  // Clearing an unfocused field can focus it before the new model reaches this component.
  open.value = true;
  emit('focus', event);
}

function handleBlur(event: FocusEvent) {
  editorFocused = false;
  open.value = false;
  emit('blur', event);
}

// Replacing text with itself can emit only input, clearing only a model update.
// When both fire, Vue batches the list's navigation reset.
function handleEdit() {
  open.value = editorFocused;
  edits.value += 1;
}

function handleSelection(option: DrAutocompleteOption<T>) {
  model.value = props.itemText(option.item);
}

function handleKeydown(event: KeyboardEvent, native: DropdownTrigger['native']) {
  emit('keydown', event);
  native.onKeydown(event);
}

function focus(settings?: FocusOptions) {
  dropdown.value?.focus(settings);
}

defineExpose<DrAutocompleteExposed>({ focus });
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
      <span
        v-if="hasLabel()"
        :id="labelId"
      >
        <slot name="label">{{ props.label }}</slot>
      </span>
    </template>

    <template #default="field">
      <div
        ref="anchor"
        class="DrAutocomplete"
      >
        <DrDropdown
          ref="dropdown"
          v-model:open="open"
          popup="listbox"
          combobox="editable"
          width="anchor"
          :anchor="anchor"
          :disabled="unavailable"
          :return-focus="() => null"
        >
          <template #trigger="{ native }">
            <DrInputBase
              :id="field.id"
              :ref="native.ref"
              v-model="model"
              :model-modifiers="editorModifiers"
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
              :aria="inputAria(native, field.describedBy)"
              @update:model-value="handleEdit"
              @input="handleEdit"
              @focus="handleFocus"
              @blur="handleBlur"
              @limit-exceeded="emitLimitExceeded"
              @keydown="event => handleKeydown(event, native)"
              @wheel="emitWheel"
              @compositionstart="native.onCompositionstart"
              @compositionend="native.onCompositionend"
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

          <template #default="{ connection }">
            <DrListbox
              :connection="connection"
              :items="matches"
              :item-key="optionKey"
              :item-disabled="isDisabled"
              :model-value="undefined"
              :aria="listAria()"
              @update:model-value="handleSelection"
            >
              <template #item="{ item: option, active, disabled: locked }">
                <slot
                  name="item"
                  :item="option.item"
                  :index="option.index"
                  :active="active"
                  :disabled="locked"
                >{{ props.itemText(option.item) }}</slot>
              </template>
            </DrListbox>
          </template>
        </DrDropdown>
      </div>
    </template>
  </DrControl>
</template>

<style scoped>
  .DrAutocomplete {
    display: flex;
    flex: 1;
    align-self: stretch;
    min-width: 0;
  }
</style>
