<script setup lang="ts">
import { onBeforeMount, ref, watch } from 'vue';
import DrSelect from '@/forms/components/DrSelect/DrSelect.vue';
import TestItem from '@/forms/components/DrSelect/DrSelectCollections/TestItem/TestItem.story.vue';
import type {
  SelectCollectionItem,
  SelectCollectionsProps,
} from '@/forms/components/DrSelect/DrSelectCollections/types.support';

defineOptions({ inheritAttrs: false });

const props = defineProps<SelectCollectionsProps>();

function createItem(id: number): SelectCollectionItem {
  return { id, label: `Option ${id}` };
}

const initialItems = Array.from({ length: 40 }, (_, index) => createItem(index + 1));
const items = ref(initialItems);
const initialSelection = initialItems[19];

if (initialSelection === undefined) {
  throw new Error('Missing initial gallery selection.');
}

const selected = ref(initialSelection);
const updates = ref(0);
let renders = 0;

onBeforeMount(() => {
  if (props.stateful) {
    items.value = items.value.slice(0, 4);
    selected.value = items.value[1] ?? selected.value;
  }
});

function renderNumber() {
  renders += 1;

  return renders;
}

function handleSelection(item: SelectCollectionItem) {
  updates.value += 1;
  selected.value = item;
}

watch(() => props.operation, (operation) => {
  if (operation == null) {
    return;
  }

  switch (operation) {
    case 'reverse':
      items.value.reverse();
      break;

    case 'splice':
      items.value.splice(0, 2, createItem(41), createItem(42));
      break;

    case 'replace':
      items.value = [...items.value.slice(20), ...items.value.slice(0, 20)];
      break;

    case 'add':
      items.value.unshift(createItem(43));
      break;

    case 'copy':
      items.value = [...items.value];
      break;

    case 'clone-first':
      items.value = items.value.map((item, index) => index === 0 ? { ...item } : item);
      break;

    case 'rename':
      for (const item of items.value) {
        item.label = `Updated ${item.id}`;
      }

      break;

    case 'last':
      selected.value = items.value.at(-1) ?? selected.value;
      break;

    case 'shrink':
      items.value = items.value.slice(0, 25);
      break;

    case 'remove':
      items.value = items.value.filter((item) => item !== selected.value);
      break;

    case 'return':
      items.value = [...items.value, selected.value];
      break;

    case 'clear':
      items.value = [];
      break;

    case 'restore':
      items.value = [...initialItems];
  }
});
</script>

<template>
  <DrSelect
    :model-value="selected"
    label="Collection"
    :items="items"
    @update:model-value="handleSelection"
  >
    <template #item="{ item, active }">
      <TestItem
        v-if="props.stateful"
        :item="item"
      />

      <span
        v-else
        :data-render="renderNumber()"
        :data-active="active"
      >{{ item.label }}</span>
    </template>
  </DrSelect>

  <p data-testid="selection">{{ selected.label }}</p>

  <output aria-label="Updates">{{ updates }}</output>
</template>
