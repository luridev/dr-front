<script setup lang="ts">
import { provide } from 'vue';
import { drInputEditorKey } from '@/forms/components/DrInput/composables/useDrInputEditor/config';

defineOptions({ inheritAttrs: false });

// The label is a sibling of DrInputBase, outside its editor isolation boundary.
provide(drInputEditorKey, undefined);
</script>

<template>
  <slot />
</template>
