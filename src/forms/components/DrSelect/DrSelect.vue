<script setup lang="ts" generic="T, M extends Mode | undefined = 'single', C extends boolean | undefined = false">
import { computed, h, provide, useId, useTemplateRef, watch } from 'vue';
import DrButtonBase from '@/actions/components/DrButtonBase/DrButtonBase.vue';
import DrIconButton from '@/actions/components/DrIconButton/DrIconButton.vue';
import DrListbox from '@/collections/components/DrListbox/DrListbox.vue';
import { useDrTranslation } from '@/configuration/composables/useDrTranslation/useDrTranslation';
import DrControl from '@/forms/components/DrControl/DrControl.vue';
import DrSelectTrigger from '@/forms/components/DrSelect/components/DrSelectTrigger/DrSelectTrigger.vue';
import DrSelectValueItem from '@/forms/components/DrSelect/components/DrSelectValueItem/DrSelectValueItem.vue';
import { useSelectValue } from '@/forms/components/DrSelect/composables/useSelectValue/useSelectValue';
import { resolveClearButtonAriaLabel } from '@/forms/lib/resolveClearButtonAriaLabel/resolveClearButtonAriaLabel';
import DrCloseIcon from '@/icons/components/DrCloseIcon/DrCloseIcon.generated.vue';
import DrDropdown from '@/overlays/components/DrDropdown/DrDropdown.vue';
import { dropdownCloseOnBackdropKey } from '@/overlays/keys';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type { DrIconButtonExposed } from '@/actions/components/DrIconButton/types';
import type {
  DrSelectEmits,
  DrSelectExposed,
  DrSelectMultipleItem,
  DrSelectPanel,
  DrSelectProps,
  DrSelectSlots,
  DrSelectMode as Mode,
} from '@/forms/components/DrSelect/types';
import type { DrDropdownExposed } from '@/overlays/components/DrDropdown/types';

defineOptions({ inheritAttrs: false });

const props: DrSelectProps<T, Mode | undefined, boolean | undefined> = defineProps<DrSelectProps<T, M, C>>();
const emit = defineEmits<DrSelectEmits<NoInfer<T>, M, C>>();
const slots = defineSlots<DrSelectSlots<T, M>>();
const anchor = useTemplateRef<HTMLElement>('anchor');
const clearButton = useTemplateRef<DrIconButtonExposed>('clearButton');
const dropdown = useTemplateRef<DrDropdownExposed>('dropdown');
const t = useDrTranslation();
const labelId = `${useId()}-label`;
const valueId = `${labelId}-value`;

const {
  multiple, disabled, entries, selectedIndex, activeIndex, selected, valueKeys, valueProps, isDisabled, clear,
  handleSelection, update,
} = useSelectValue<T, M, C>(props, emit);

provide(dropdownCloseOnBackdropKey, false);

const placeholder = computed(() => props.items.length === 0 ? props.emptyText ?? t('select.empty') : props.placeholder);

function labelledBy() {
  return slots.label != null || isNonBlankString(props.label) ? labelId : undefined;
}

const accessibleLabel = computed(() => {
  if (isNonBlankString(props.label)) {
    return props.label;
  }

  return isNonBlankString(props.placeholder) ? props.placeholder : t('select.choose');
});

const clearLabel = computed(() => resolveClearButtonAriaLabel(t, accessibleLabel.value));

// Check focus before Vue removes the button and the browser moves focus to the document.
watch(() => clear.value != null, (visible) => {
  if (!visible && !disabled.value && clearButton.value?.element?.matches(':focus') === true) {
    focus({ preventScroll: true });
  }
});

// Prevent the focus change on mousedown. Canceling pointerdown also suppresses the tap's click in WebKit.
function handleClearMousedown(event: MouseEvent) {
  event.preventDefault();
}

watch(() => clearButton.value?.element, (button, _, cleanup) => {
  if (button != null) {
    button.addEventListener('mousedown', handleClearMousedown);

    cleanup(() => {
      button.removeEventListener('mousedown', handleClearMousedown);
    });
  }
});

function handleClear(open: boolean) {
  if (clear.value != null) {
    update(clear.value());

    if (!open || !multiple.value) {
      focus({ preventScroll: true });
    }
  }
}

// Pass the original slot through. Recreating a forwarding slot here invalidates every row on each edit.
function MultipleList(panel: DrSelectPanel<T>) {
  if (props.mode !== 'multiple') {
    return;
  }

  return h(DrListbox<DrSelectMultipleItem<T>, 'multiple'>, {
    class: 'DrSelectList',
    mode: 'multiple',
    connection: panel.connection,
    items: props.items,
    itemKey: props.itemKey,
    itemDisabled: props.itemDisabled,
    max: props.max,
    modelValue: props.modelValue,
    aria: { ariaLabel: accessibleLabel.value, ariaLabelledBy: panel.modal ? undefined : labelledBy() },
    'onUpdate:modelValue': update,
  }, { item: panel.content });
}

MultipleList.inheritAttrs = false;

function describe(message?: string) {
  return multiple.value ? [valueId, message].filter(isNonBlankString).join(' ') : message;
}

function focus(options?: FocusOptions) {
  dropdown.value?.focus(options);
}

defineExpose<DrSelectExposed>({ focus });
</script>

<template>
  <DrControl
    class="DrSelect__control"
    :class="$attrs.class"
    :label-position="props.labelPosition"
    :disabled="disabled"
    :state="props.state ?? 'normal'"
    :message="props.message"
    bordered
  >
    <template #label>
      <span
        v-if="labelledBy() != null"
        :id="labelId"
      >
        <slot name="label">{{ props.label }}</slot>
      </span>
    </template>

    <template #default="field">
      <div
        ref="anchor"
        class="DrSelect"
      >
        <DrDropdown
          ref="dropdown"
          class="DrSelect__popup"
          popup="listbox"
          :combobox="multiple ? undefined : 'select-only'"
          :anchor="anchor"
          :title="accessibleLabel"
          :disabled="disabled"
          :modal-below="560"
        >
          <template #trigger="{ native, open, modal }">
            <DrSelectTrigger
              :id="field.id"
              :ref="native.ref"
              :disabled="field.disabled"
              :is-placeholder="valueProps == null"
              :value-id="multiple ? valueId : undefined"
              :aria="native.aria"
              :accessible-label="accessibleLabel"
              :labelled-by="labelledBy()"
              :invalid="field.state === 'error'"
              :described-by="describe(field.describedBy)"
              @click="native.onClick"
              @keydown="native.onKeydown"
            >
              <slot
                v-if="valueProps != null"
                name="value"
                v-bind="valueProps"
              >
                <template
                  v-for="(option, position) in selected"
                  :key="multiple ? valueKeys[position] : position"
                >
                  <template v-if="position > 0">, </template>

                  <DrSelectValueItem
                    v-if="multiple && slots.item != null"
                    :item="option.item"
                    :index="option.index"
                    :disabled="isDisabled(option)"
                    :content="slots.item"
                  />

                  <slot
                    v-else
                    name="item"
                    :item="option.item"
                    :index="option.index"
                    :selected="true"
                    :disabled="isDisabled(option)"
                    :active="open && !modal && activeIndex === option.index"
                  >{{ String(option.item) }}</slot>
                </template>
              </slot>

              <template v-else>{{ placeholder }}</template>
            </DrSelectTrigger>

            <DrIconButton
              v-if="clear != null"
              ref="clearButton"
              class="DrSelect__clear"
              :title="clearLabel"
              :aria="{ ariaControls: field.id }"
              focus-ring="inside"
              size="small"
              @click="() => handleClear(open)"
            >
              <DrCloseIcon :size="16" />
            </DrIconButton>
          </template>

          <template #default="{ connection, modal, close }">
            <MultipleList
              v-if="multiple"
              :connection="connection"
              :modal="modal"
              :content="slots.item"
            />

            <DrListbox
              v-else
              class="DrSelectList"
              :connection="connection"
              :items="entries"
              :item-key="option => option.index"
              :item-disabled="isDisabled"
              :model-value="entries[selectedIndex]"
              :aria="{ ariaLabel: accessibleLabel, ariaLabelledBy: modal ? undefined : labelledBy() }"
              @update:model-value="handleSelection"
            >
              <template #item="{ item: option, index, active, selected: checked, disabled: locked }">
                <slot
                  name="item"
                  :item="option.item"
                  :index="index"
                  :selected="checked"
                  :disabled="locked"
                  :active="active"
                >{{ String(option.item) }}</slot>
              </template>
            </DrListbox>

            <div
              v-if="multiple && modal"
              class="DrSelect__actions"
            >
              <DrButtonBase @click="close">{{ t('select.done') }}</DrButtonBase>
            </div>
          </template>
        </DrDropdown>
      </div>
    </template>
  </DrControl>
</template>

<style scoped>
  .DrSelect {
    display: flex;
    align-self: stretch;
    width: 100%;
    min-width: 0;
  }

  .DrSelect__clear {
    align-self: center;
    margin-inline-end: var(--dr-space-xsmall);
    color: var(--dr-color-text-secondary);
  }

  .DrSelect__clear:hover {
    background: var(--dr-color-layer-hover);
    color: var(--dr-color-text-primary);
  }

  .DrSelect__actions {
    display: flex;
    flex: none;
    justify-content: flex-end;
    padding: var(--dr-space-small) var(--dr-space-medium);
    border-top: 1px solid var(--dr-color-border-primary);
  }

  /* The floating panel lacks this component's scope attribute. The dialog shares the class. */
  :global(.DrSelect__popup:not([aria-modal])) {
    min-width: min(var(--dr-dropdown-anchor-width), var(--dr-dropdown-available-width));
    max-width: min(40rem, var(--dr-dropdown-available-width));
    max-height: min(20rem, var(--dr-dropdown-available-height));
  }

  .DrSelectList {
    border-radius: 0;
  }

  .DrSelectList[aria-activedescendant]:focus-visible {
    outline: none;
  }

  /* Keep the bottom gap outside the scrollport so the dialog corners cannot clip the last option. */
  .DrSelect__popup[aria-modal] .DrSelectList:last-child {
    margin-block-end: var(--dr-space-xsmall);
    padding-block-end: 0;
  }
</style>
