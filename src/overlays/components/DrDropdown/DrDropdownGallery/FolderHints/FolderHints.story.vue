<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { FolderHintsProps } from '@/overlays/components/DrDropdown/DrDropdownGallery/FolderHints/types.support';

defineOptions({ inheritAttrs: false });

const props = defineProps<FolderHintsProps>();
const model = defineModel<string>({ required: true });

const matches = computed(() =>
  props.folders.filter((folder) => folder.toLowerCase().includes(model.value.toLowerCase())),
);

const active = ref(-1);

function optionId(index: number) {
  return `${props.connection.id}-${index}`;
}

function choose(folder: string) {
  model.value = folder;
  props.connection.close();
}

function handleKeydown(event: KeyboardEvent) {
  const count = matches.value.length;

  if (count === 0) {
    return;
  }

  const folder = matches.value[active.value];

  if (event.key === 'Enter' && folder != null) {
    event.preventDefault();
    choose(folder);
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    active.value = (active.value + step + count) % count;
  }
}

watch(matches, () => {
  active.value = 0;
});

watch(() => props.connection, (connection, _, cleanup) => {
  active.value = connection.initial === 'previous' ? matches.value.length - 1 : 0;

  cleanup(connection.register({
    activeId: () => matches.value[active.value] == null ? undefined : optionId(active.value),
    onKeydown: handleKeydown,
  }));
}, { immediate: true });
</script>

<template>
  <div
    :id="props.connection.id"
    role="listbox"
    aria-label="Matching notebooks"
    class="FolderHints"
  >
    <button
      v-for="(folder, index) in matches"
      :id="optionId(index)"
      :key="folder"
      type="button"
      role="option"
      tabindex="-1"
      :aria-selected="index === active"
      class="FolderHints__option"
      @mousedown.prevent
      @click="() => choose(folder)"
    >{{ folder }}</button>
  </div>

  <span
    v-if="matches.length === 0"
    role="status"
    class="FolderHints__empty"
  >No matching notebooks</span>
</template>

<style scoped>
  .FolderHints {
    display: flex;
    flex-direction: column;
  }

  .FolderHints__option,
  .FolderHints__empty {
    padding: var(--dr-space-small) var(--dr-space-medium);
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
  }

  .FolderHints__option {
    cursor: pointer;
  }

  .FolderHints__option:hover {
    background-color: var(--dr-color-layer-hover);
  }

  .FolderHints__option[aria-selected='true'] {
    outline: var(--dr-focus-width) solid var(--dr-color-focus);
    outline-offset: calc(-1 * var(--dr-focus-width));
    background-color: var(--dr-color-layer-active);
  }
</style>
