<!-- Generated from src/assets/icons/system/refresh.svg by generate:icons. Do not edit. -->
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
    class="DrRefreshIcon"
    :class="$attrs.class"
    aria-hidden="true"
    focusable="false"
    :width="props.size ?? '1em'"
    :height="props.size ?? '1em'"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
  >
    <path
      d="M13 10.25A5.5 5.5 0 1 1 13.25 6M13.25 2.5V6h-3.5"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
:where(.DrRefreshIcon) {
  display: block;
  flex: none;
  color: inherit;
}
</style>
