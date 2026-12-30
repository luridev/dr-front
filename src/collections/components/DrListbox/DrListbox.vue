<script setup lang="ts" generic="T extends ListboxValue, M extends DrListboxMode | undefined = 'single', G = unknown">
import { computed, useId, useTemplateRef } from 'vue';
import DrListboxOption from '@/collections/components/DrListbox/components/DrListboxOption/DrListboxOption.vue';
import { useListboxNavigation } from '@/collections/components/DrListbox/composables/useListboxNavigation/useListboxNavigation';
import { useGroupedCollection } from '@/collections/composables/useGroupedCollection/useGroupedCollection';
import { createSelection } from '@/collections/lib/createSelection/createSelection';
import { useDrTranslation } from '@/configuration/composables/useDrTranslation/useDrTranslation';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type {
  DrListboxEmits,
  DrListboxExposed,
  DrListboxMode,
  DrListboxProps,
  DrListboxSlots,
  ListboxRow,
  ListboxValue,
} from '@/collections/components/DrListbox/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrListboxProps<T, M, G>>();
const emit = defineEmits<DrListboxEmits<NoInfer<T>, M>>();
const slots = defineSlots<DrListboxSlots<T, G>>();

const list = useTemplateRef<HTMLElement>('list');
const t = useDrTranslation();
const uid = useId();
const emptyId = `${uid}-empty`;
const multiple = computed(() => props.mode === 'multiple');
const selection = computed(() => createSelection<T, M>(props));
const groups = useGroupedCollection<T, G>(props);

const sections = computed(() => groups.value.map((section) => ({
  ...section,
  rows: section.rows.map(({ item, index, key, id }) => {
    const selected = selection.value.has(key);
    const disabled = props.itemDisabled?.(item) === true || (!selected && selection.value.full);

    return { item, index, id, selected, disabled };
  }),
})));

const rows = computed(() => sections.value.flatMap((section) => section.rows));
const labelledBy = computed(() => isNonBlankString(props.aria?.ariaLabelledBy) ? props.aria.ariaLabelledBy : undefined);

const label = computed(() => {
  if (labelledBy.value != null) {
    return undefined;
  }

  return isNonBlankString(props.aria?.ariaLabel) ? props.aria.ariaLabel : t('select.choose');
});

const describedBy = computed(() => {
  const hint = props.aria?.ariaDescribedBy;

  return rows.value.length > 0 ? hint : [hint, emptyId].filter(isNonBlankString).join(' ');
});

function choose(row: ListboxRow<T>) {
  const next = selection.value.next(row.item);

  if (next !== undefined) {
    emit('update:modelValue', next);

    if (!multiple.value) {
      props.connection?.close();
    }
  }
}

const navigation = useListboxNavigation({
  list,
  rows,
  connection: () => props.connection,
  choose,
});

const { activeId, virtual, handleFocus, handleKeydown, handlePointermove, handleClick } = navigation;
const tabIndex = computed(() => virtual.value ? -1 : 0);

function caption(value: ListboxValue, index: number, kind: 'listbox.group' | 'listbox.option') {
  if (typeof value === 'object' || typeof value === 'function' || value === '') {
    return t(kind, { number: index + 1 });
  }

  return String(value);
}

function focus(options?: FocusOptions) {
  if (!virtual.value) {
    list.value?.focus(options);
  }
}

defineExpose<DrListboxExposed>({ focus });
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -- Dynamic 0/-1 for combobox focus. -->
  <div
    :id="props.connection?.id ?? uid"
    ref="list"
    class="DrListbox"
    :class="$attrs.class"
    role="listbox"
    :tabindex="tabIndex"
    :aria-label="label"
    :aria-labelledby="labelledBy"
    :aria-describedby="describedBy"
    :aria-multiselectable="multiple || undefined"
    :aria-activedescendant="virtual ? undefined : activeId"
    :data-dr-dialog-initial-focus="props.connection?.focus === 'panel' ? '' : undefined"
    @focus="handleFocus"
    @keydown="handleKeydown"
    @mousedown.prevent
    @pointermove="handlePointermove"
    @click="handleClick"
  >
    <div
      v-if="rows.length === 0"
      :id="emptyId"
      class="DrListbox__empty"
    >{{ t('select.empty') }}</div>

    <div
      v-for="(section, index) in sections"
      :key="section.id"
      :role="section.group == null ? 'none' : 'group'"
      :aria-labelledby="section.labelId"
    >
      <div
        v-if="section.group != null"
        :id="section.labelId"
        class="DrListbox__group"
      >
        <slot
          name="group"
          :group="section.group"
          :count="section.rows.length"
        >{{ caption(section.group, index, 'listbox.group') }}</slot>
      </div>

      <DrListboxOption
        v-for="row in section.rows"
        :id="row.id"
        :key="row.id"
        :item-slot="slots.item"
        :fallback="caption"
        :item="row.item"
        :index="row.index"
        :multiple="multiple"
        :selected="row.selected"
        :disabled="row.disabled"
        :active="row.id === activeId"
      />
    </div>
  </div>
</template>

<style scoped>
  .DrListbox {
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
    max-height: 20rem;
    padding: var(--dr-space-xsmall);
    overflow: auto;
    border-radius: var(--dr-border-radius-surface);
    background-color: var(--dr-color-background-primary);
    color: var(--dr-color-text-primary);
    text-align: start;
  }

  .DrListbox:focus-visible {
    outline: var(--dr-focus-width) solid var(--dr-color-focus);
    outline-offset: calc(-1 * var(--dr-focus-width));
  }

  .DrListbox:focus-visible .DrListbox__option_active {
    outline: var(--dr-focus-width) solid var(--dr-color-focus);
    outline-offset: calc(-1 * var(--dr-focus-width));
    box-shadow: none;
  }

  .DrListbox__group,
  .DrListbox__empty {
    padding: var(--dr-space-small) var(--dr-space-medium);
    color: var(--dr-color-text-secondary);
    overflow-wrap: anywhere;
  }

  .DrListbox__group {
    font-size: var(--dr-font-size-small);
    font-weight: 600;
  }
</style>
