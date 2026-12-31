<script setup lang="ts" generic="T">
import type { DrSelectValueItemProps } from '@/forms/components/DrSelect/components/DrSelectValueItem/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrSelectValueItemProps<T>>();

// Each selected item owns the dependencies of its slot, just like a listbox row.
function Content() {
  return props.content({
    item: props.item, index: props.index, active: false, selected: true, disabled: props.disabled,
  });
}
</script>

<template>
  <span class="DrSelectValueItem"><Content /></span>
</template>

<style scoped>
  .DrSelectValueItem {
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: bottom;
    white-space: nowrap;
  }
</style>
