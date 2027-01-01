<script setup lang="ts" generic="T extends Item, M extends DrListboxMode | undefined = 'single', G = unknown">
import { inject, nextTick, provide, useTemplateRef, watch } from 'vue';
import DrCollectionOption from '@/collections/components/DrCollectionOption/DrCollectionOption.vue';
import { useSelectionList } from '@/collections/composables/useSelectionList/useSelectionList';
import { listboxFieldKey } from '@/collections/keys';
import { useDrTranslation } from '@/configuration/composables/useDrTranslation/useDrTranslation';
import type {
  DrListboxEmits, DrListboxExposed, DrListboxMode, DrListboxProps, DrListboxSlots,
} from '@/collections/components/DrListbox/types';
import type { CollectionValue as Item } from '@/collections/composables/useSelectionList/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrListboxProps<T, M, G>>();
const emit = defineEmits<DrListboxEmits<NoInfer<T>, M>>();
const slots = defineSlots<DrListboxSlots<T, G>>();
const list = useTemplateRef<HTMLElement>('list');
const t = useDrTranslation();
const parentField = inject(listboxFieldKey, undefined);
const resetOn = parentField != null && 'resetOn' in parentField ? parentField.resetOn : undefined;

const {
  activeId, attributes, caption, emptyId, focus, multiple, sections, activeRow, restoreSelection, ensureVisible,
  handleFocus, handleKeydown, handlePointermove, handleClick,
} = useSelectionList<T, M, G>(props, list, emit, { manual: resetOn != null });

// Only Single tracks the field's position. Multiple keeps its own active row on model changes.
const field = !multiple.value && parentField != null && 'model' in parentField ? parentField : undefined;

if (parentField != null) {
  provide(listboxFieldKey, undefined);
}

if (resetOn != null) {
  watch(resetOn, () => {
    restoreSelection();

    if (list.value != null) {
      list.value.scrollTop = 0;
    }
  });
}

if (field != null) {
  watch(activeRow, (row) => {
    field.activeIndex.value = row != null && 'index' in row ? row.index : undefined;
  }, { immediate: true, flush: 'sync' });

  watch(field.model, restoreSelection);

  // A changed sequence can put a different option at the same active position.
  watch(field.rowKeys, (keys, previous) => {
    if (keys.length !== previous.length || keys.some((key, index) => key !== previous[index])) {
      void nextTick(ensureVisible);
    }
  });
}

defineExpose<DrListboxExposed>({ focus });
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -- Dynamic 0/-1 for combobox focus. -->
  <div
    :id="attributes.id"
    ref="list"
    :tabindex="attributes.tabindex"
    class="DrListbox"
    :class="$attrs.class"
    role="listbox"
    :aria-label="attributes.ariaLabel"
    :aria-labelledby="attributes.ariaLabelledBy"
    :aria-describedby="attributes.ariaDescribedBy"
    :aria-multiselectable="attributes.ariaMultiselectable"
    :aria-activedescendant="attributes.ariaActiveDescendant"
    :data-dr-dialog-initial-focus="attributes.initialFocus"
    @focus="handleFocus"
    @keydown="handleKeydown"
    @mousedown.prevent
    @pointermove="handlePointermove"
    @click="handleClick"
  >
    <div
      v-if="sections.length === 0"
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

      <DrCollectionOption
        v-for="row in section.rows"
        :id="row.id"
        :key="field?.rowKeys.value[row.index] ?? row.id"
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
