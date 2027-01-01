<script setup lang="ts" generic="T extends Item, M extends DrGridListMode | undefined = 'single', G = unknown">
import { inject, provide, useTemplateRef } from 'vue';
import DrCollectionOption from '@/collections/components/DrCollectionOption/DrCollectionOption.vue';
import { useGridActions } from '@/collections/components/DrGridList/composables/useGridActions/useGridActions';
import { useSelectionList } from '@/collections/composables/useSelectionList/useSelectionList';
import { compositeTabIndexKey } from '@/collections/keys';
import { useDrTranslation } from '@/configuration/composables/useDrTranslation/useDrTranslation';
import DrCheckboxBase from '@/forms/components/DrCheckboxBase/DrCheckboxBase.vue';
import type {
  DrGridListEmits, DrGridListExposed, DrGridListMode, DrGridListProps, DrGridListSlots,
} from '@/collections/components/DrGridList/types';
import type { CollectionValue as Item } from '@/collections/composables/useSelectionList/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrGridListProps<T, M, G>>();
const emit = defineEmits<DrGridListEmits<NoInfer<T>, M>>();
const slots = defineSlots<DrGridListSlots<T, G>>();
const list = useTemplateRef<HTMLElement>('list');
const t = useDrTranslation();
const parentTabIndex = inject(compositeTabIndexKey, undefined);
const actions = useGridActions(list, () => props.connection?.focus === 'trigger');

provide(compositeTabIndexKey, -1);

const {
  activeId, logicalId, attributes, caption, emptyId, focus, multiple, sections,
  activate, handleFocus, handleKeydown, handlePointermove, handleClick,
} = useSelectionList<T, M, G>(props, list, emit, { actions });

function handleMousedown(event: MouseEvent) {
  if (!actions.isAction(event)) {
    event.preventDefault();
  }
}

function handleFocusin(event: FocusEvent) {
  actions.handleFocusin(event);

  if (actions.interacting.value) {
    activate(event);
  }
}

function handleGridKeydown(event: KeyboardEvent) {
  if (event.target === list.value || actions.handleActionKeydown(event)) {
    handleKeydown(event);
  }
}

defineExpose<DrGridListExposed>({ focus });
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -- Dynamic tabindex is 0 or -1. -->
  <div
    :id="attributes.id"
    ref="list"
    :tabindex="parentTabIndex ?? attributes.tabindex"
    class="DrGridList"
    :class="$attrs.class"
    :data-dr-managed-tab="actions.interacting.value ? '' : undefined"
    role="grid"
    :aria-label="attributes.ariaLabel"
    :aria-labelledby="attributes.ariaLabelledBy"
    :aria-describedby="attributes.ariaDescribedBy"
    :aria-multiselectable="attributes.ariaMultiselectable"
    :aria-activedescendant="attributes.ariaActiveDescendant"
    :data-dr-dialog-initial-focus="attributes.initialFocus"
    @focus="handleFocus"
    @focusin="handleFocusin"
    @focusout="actions.handleFocusout"
    @keydown="handleGridKeydown"
    @mousedown="handleMousedown"
    @pointermove="handlePointermove"
    @click.capture="actions.handleClickCapture"
    @click="handleClick"
  >
    <div
      v-if="sections.length === 0"
      role="row"
    >
      <div
        :id="emptyId"
        class="DrGridList__empty"
        role="gridcell"
      >{{ t('select.empty') }}</div>
    </div>

    <div
      v-for="(section, index) in sections"
      :key="section.id"
      :role="section.group == null ? 'none' : 'rowgroup'"
      :aria-labelledby="section.labelId"
    >
      <div
        v-if="section.group != null"
        role="row"
      >
        <div :role="section.toggle == null ? 'rowheader' : 'gridcell'">
          <component
            :is="section.toggle == null ? 'div' : 'button'"
            :id="section.toggle?.id"
            class="DrGridList__group"
            :class="{ DrGridList__group_active: section.toggle != null && section.toggle.id === activeId }"
            :type="section.toggle == null ? undefined : 'button'"
            :role="section.toggle == null ? undefined : 'checkbox'"
            :data-dr-grid-target="section.toggle == null ? undefined : ''"
            :tabindex="section.toggle == null ? undefined : -1"
            :aria-checked="section.toggle?.indeterminate ? 'mixed' : section.toggle?.checked"
            :disabled="section.toggle?.disabled"
          >
            <DrCheckboxBase
              v-if="section.toggle != null"
              :checked="section.toggle.checked"
              :indeterminate="section.toggle.indeterminate"
              :disabled="section.toggle.disabled"
            />

            <span :id="section.labelId">
              <slot
                name="group"
                :group="section.group"
                :count="section.rows.length"
              >{{ caption(section.group, index, 'listbox.group') }}</slot>
            </span>
          </component>
        </div>
      </div>

      <div
        v-for="row in section.rows"
        :key="row.id"
        role="row"
      >
        <DrCollectionOption
          :id="row.id"
          grid
          :item-slot="slots.item"
          :fallback="caption"
          :item="row.item"
          :index="row.index"
          :multiple="multiple"
          :selected="row.selected"
          :disabled="row.disabled"
          :logical-active="row.id === logicalId"
          :active="row.id === activeId"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
  .DrGridList {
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

  .DrGridList__empty,
  .DrGridList__group {
    padding: var(--dr-space-small) var(--dr-space-medium);
    color: var(--dr-color-text-secondary);
    overflow-wrap: anywhere;
  }

  .DrGridList__group {
    display: flex;
    box-sizing: border-box;
    gap: var(--dr-space-medium);
    align-items: center;
    width: 100%;
    border: 0;
    border-radius: var(--dr-border-radius-control);
    background: transparent;
    font: inherit;
    font-size: var(--dr-font-size-small);
    font-weight: 600;
    text-align: start;
  }

  .DrGridList__group:where(:enabled:hover) {
    background: var(--dr-color-layer-hover);
  }

  .DrGridList__group:enabled {
    cursor: pointer;
  }

  .DrGridList__group:disabled {
    cursor: var(--dr-disabled-cursor);
  }

  .DrGridList__group:disabled > span:last-child {
    opacity: var(--dr-opacity-65);
  }

  .DrGridList__group_active {
    background: var(--dr-color-background-highlight);
    box-shadow: inset 2px 0 0 var(--dr-color-indicator);
  }

  .DrGridList:focus-visible,
  .DrGridList:focus-visible :is(.DrGridList__option_active, .DrGridList__group_active) {
    outline: var(--dr-focus-width) solid var(--dr-color-focus);
    outline-offset: calc(-1 * var(--dr-focus-width));
    box-shadow: none;
  }

  @media (forced-colors: active) {
    .DrGridList__group_active {
      outline: var(--dr-focus-width) solid Highlight;
      outline-offset: calc(-1 * var(--dr-focus-width));
    }
  }
</style>
