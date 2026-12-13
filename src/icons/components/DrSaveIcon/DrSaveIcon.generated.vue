<!-- Generated from src/assets/icons/system/save.svg by generate:icons. Do not edit. -->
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
    class="DrSaveIcon"
    :class="$attrs.class"
    aria-hidden="true"
    focusable="false"
    :width="props.size ?? '1em'"
    :height="props.size ?? '1em'"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
  >
    <path
      d="M3.25 2h7.5L14 5.25v7.5A1.25 1.25 0 0 1 12.75 14h-9.5
       A1.25 1.25 0 0 1 2 12.75v-9.5A1.25 1.25 0 0 1 3.25 2Z
       M5 2v4h4.5V2M5 14V9.5h6V14"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
:where(.DrSaveIcon) {
  display: block;
  flex: none;
  color: inherit;
}
</style>
