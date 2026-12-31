<script setup lang="ts" generic="T">
import { computed, provide, ref, toRaw, useId, useTemplateRef } from 'vue';
import DrListbox from '@/collections/components/DrListbox/DrListbox.vue';
import { useCollectionKeys } from '@/collections/composables/useCollectionKeys/useCollectionKeys';
import { listboxFieldKey } from '@/collections/keys';
import { useDrTranslation } from '@/configuration/composables/useDrTranslation/useDrTranslation';
import DrControl from '@/forms/components/DrControl/DrControl.vue';
import DrSelectTrigger from '@/forms/components/DrSelect/components/DrSelectTrigger/DrSelectTrigger.vue';
import { isSameValue } from '@/forms/lib/isSameValue/isSameValue';
import DrDropdown from '@/overlays/components/DrDropdown/DrDropdown.vue';
import { dropdownCloseOnBackdropKey } from '@/overlays/keys';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type { DrSelectExposed, DrSelectOption, DrSelectProps, DrSelectSlots } from '@/forms/components/DrSelect/types';
import type { DrDropdownExposed } from '@/overlays/components/DrDropdown/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrSelectProps<T>>(), {
  disabled: false,
  state: 'normal',
});

const model = defineModel<T>({ required: true });
const slots = defineSlots<DrSelectSlots<T>>();
const dropdown = useTemplateRef<DrDropdownExposed>('dropdown');
const t = useDrTranslation();
const labelId = `${useId()}-label`;
const disabled = computed(() => props.disabled || props.items.length === 0);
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

// DrSelect accepts any T, including null. The list navigates positions, the field compares original values.
const entries = computed(() => props.items.map((item, index) => ({ item, index })));

// Navigation follows positions, but Vue must move slot instances with their original items.
const rawItems = computed(() => props.items.map(toRaw));
const itemKey = useCollectionKeys(rawItems);

const rowKeys = computed(() => {
  const occurrences = new Map<T, number>();

  return rawItems.value.map((item) => {
    const occurrence = occurrences.get(item) ?? 0;
    occurrences.set(item, occurrence + 1);

    return `${itemKey(item)}-${occurrence}`;
  });
});

const selectedIndex = computed(() => {
  const selected = model.value;

  return selected === undefined ? -1 : props.items.findIndex((item) => isSameValue(item, selected));
});

const activeIndex = ref<number>();
provide(listboxFieldKey, { activeIndex, model, rowKeys });
provide(dropdownCloseOnBackdropKey, false);

function handleSelection(option: DrSelectOption<T>) {
  model.value = option.item;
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
    :state="props.state"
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
      <div class="DrSelect">
        <DrDropdown
          ref="dropdown"
          class="DrSelect__popup"
          popup="listbox"
          combobox="select-only"
          :title="accessibleLabel"
          :disabled="disabled"
          :modal-below="560"
        >
          <template #trigger="{ native, open, modal }">
            <DrSelectTrigger
              :id="field.id"
              :ref="native.ref"
              :disabled="field.disabled"
              :is-placeholder="model === undefined"
              :aria="native.aria"
              :accessible-label="accessibleLabel"
              :labelled-by="labelledBy()"
              :invalid="field.state === 'error'"
              :described-by="field.describedBy"
              @click="native.onClick"
              @keydown="native.onKeydown"
            >
              <slot
                v-if="model !== undefined"
                name="item"
                :item="model"
                :index="selectedIndex"
                :selected="true"
                :active="open && !modal && activeIndex === selectedIndex"
              >{{ String(model) }}</slot>

              <template v-else>{{ placeholder }}</template>
            </DrSelectTrigger>
          </template>

          <template #default="{ connection, modal }">
            <DrListbox
              class="DrSelectList"
              :connection="connection"
              :items="entries"
              :item-key="option => option.index"
              :model-value="entries[selectedIndex]"
              :aria="{ ariaLabel: accessibleLabel, ariaLabelledBy: modal ? undefined : labelledBy() }"
              @update:model-value="handleSelection"
            >
              <template #item="{ item: option, index, active, selected }">
                <slot
                  name="item"
                  :item="option.item"
                  :index="index"
                  :selected="selected"
                  :active="active"
                >{{ String(option.item) }}</slot>
              </template>
            </DrListbox>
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

  /* The floating panel lacks this component's scope attribute. The dialog shares the class. */
  :global(.DrSelect__popup:not([aria-modal])) {
    min-width: min(var(--dr-dropdown-anchor-width), var(--dr-dropdown-available-width));
    max-width: min(40rem, var(--dr-dropdown-available-width));
    max-height: min(20rem, var(--dr-dropdown-available-height));
  }

  .DrSelectList {
    border-radius: 0;
  }

  .DrSelectList:focus-visible {
    outline: none;
  }

  /* Keep the bottom gap outside the scrollport so the dialog corners cannot clip the last option. */
  .DrSelect__popup[aria-modal] .DrSelectList {
    margin-block-end: var(--dr-space-xsmall);
    padding-block-end: 0;
  }
</style>
