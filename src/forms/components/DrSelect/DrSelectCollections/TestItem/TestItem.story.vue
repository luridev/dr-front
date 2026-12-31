<script setup lang="ts">
import { onBeforeMount, ref, useId } from 'vue';
import type { TestItemProps } from '@/forms/components/DrSelect/DrSelectCollections/types.support';

defineOptions({ inheritAttrs: false });

const props = defineProps<TestItemProps>();
const initial = ref<number>();
const instance = useId();

onBeforeMount(() => {
  initial.value = props.item.id;
});
</script>

<template>
  <span :data-instance="instance">{{ props.item.id }}/{{ initial }}</span>
</template>
