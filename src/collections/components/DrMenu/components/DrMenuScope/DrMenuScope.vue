<script setup lang="ts">
import { onBeforeUpdate, provide } from 'vue';
import { menuScopeKey } from '@/collections/keys';
import type { DrMenuScopeProps } from '@/collections/components/DrMenu/components/DrMenuScope/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrMenuScopeProps>();

provide(menuScopeKey, props);

// The item slot can insert a separator without changing the items array.
onBeforeUpdate(() => {
  props.scheduleUpdate();
});
</script>

<template>
  <slot />
</template>
