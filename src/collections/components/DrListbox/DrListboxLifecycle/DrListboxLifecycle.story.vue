<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import { DrDropdown, DrListbox } from '@/index';
import type { LifecycleProps } from '@/collections/components/DrListbox/DrListboxLifecycle/types.support';
import type { DrListboxExposed, DrListboxMode, DrListboxProps } from '@/index';

defineOptions({ inheritAttrs: false });

const props = defineProps<LifecycleProps>();
const api = useTemplateRef<DrListboxExposed>('list');
const proposals = ref<Array<number | Array<number>>>([]);

function group(item: number) {
  if (item === 0) {
    return null;
  }

  return item < 0 ? undefined : item % 2;
}

function blocked(item: number) {
  return props.disabled?.includes(item) === true;
}

const binding = computed<DrListboxProps<number, DrListboxMode, number>>(() => ({
  items: props.items,
  itemDisabled: blocked,
  groupBy: props.grouped ? group : undefined,
  aria: {
    ariaLabel: 'Numbers',
    ariaLabelledBy: props.named ? 'caption' : undefined,
    ariaDescribedBy: 'hint',
  },
  ...props.selected == null
    ? { mode: 'single', modelValue: props.value }
    : { mode: 'multiple', modelValue: props.selected, max: props.limit },
}));

function handleRequest(value: number | Array<number>) {
  proposals.value.push(value);
}

function focusList() {
  api.value?.focus({ preventScroll: true });
}
</script>

<template>
  <div class="GalleryExample">
    <span id="caption">Available numbers</span>

    <span id="hint">Pick a number</span>

    <!-- A resize when a selected label appears could mask scroll regressions. -->
    <DrDropdown
      v-if="props.popup != null"
      popup="listbox"
      :width="300"
      :combobox="props.popup === 'trigger' ? 'select-only' : undefined"
    >
      <template #trigger="{ dom }">
        <button
          v-bind="dom"
          type="button"
          aria-label="Pick"
        >Pick</button>
      </template>

      <template #default="{ connection }">
        <DrListbox
          v-bind="binding"
          :connection="connection"
          @update:model-value="handleRequest"
        />
      </template>
    </DrDropdown>

    <DrListbox
      v-else
      ref="list"
      v-bind="binding"
      :class="props.extraClass"
      data-ignored="attribute"
      @update:model-value="handleRequest"
    >
      <template
        v-if="props.custom"
        #item="{ item, index, active, selected: chosen, disabled: locked }"
      >
        <span
          :data-index="index"
          :data-current="active"
          :data-selected="chosen"
          :data-disabled="locked"
        >{{ props.prefix }}{{ item }}</span>
      </template>
    </DrListbox>

    <button
      type="button"
      @click="focusList"
    >Focus</button>

    <output aria-label="Proposals">{{ JSON.stringify(proposals) }}</output>
  </div>
</template>
