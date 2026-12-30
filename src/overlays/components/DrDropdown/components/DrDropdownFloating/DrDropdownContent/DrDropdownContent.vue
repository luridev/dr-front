<script setup lang="ts">
import { computed, provide } from 'vue';
import { floatingScopeKey } from '@/overlays/lib/floatingScope/floatingScope';
import type { DrDropdownContentProps } from '@/overlays/components/DrDropdown/components/DrDropdownFloating/DrDropdownContent/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrDropdownContentProps>();

// Keep nested popups in this region and isolate the slot from positioning updates.
provide(floatingScopeKey, {
  target: computed(() => props.scope.target.value),
  active: computed(() => props.scope.active.value),
});
</script>

<template>
  <slot />
</template>
