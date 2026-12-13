<!-- Generated from src/assets/icons/system/folder-open.svg by generate:icons. Do not edit. -->
<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{
  size?: number | undefined;
}>();
</script>

<template>
  <svg
    class="DrFolderOpenIcon"
    :class="$attrs.class"
    aria-hidden="true"
    focusable="false"
    :width="props.size ?? '1em'"
    :height="props.size ?? '1em'"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
  >
    <path
      d="M1.75 12V3.75a1 1 0 0 1 1-1h3.5l1.5 1.75h3.5a1 1 0 0 1 1 1v1.75
       M1.75 12l1.75-4.75h10.75l-1.8 5.25a1 1 0 0 1-.95.75H2.75a1 1 0 0 1-1-1.25Z"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
:where(.DrFolderOpenIcon) {
  display: block;
  flex: none;
  color: inherit;
}
</style>
