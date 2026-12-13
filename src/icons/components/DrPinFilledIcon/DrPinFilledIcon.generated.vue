<!-- Generated from src/assets/icons/system/pin-filled.svg by generate:icons. Do not edit. -->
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
    class="DrPinFilledIcon"
    :class="$attrs.class"
    aria-hidden="true"
    focusable="false"
    :width="props.size ?? '1em'"
    :height="props.size ?? '1em'"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
  >
    <path
      d="M9 2.5 13.5 7 11.5 7.5 9.75 9.75 9.5 12.75 9 13.5
       2.5 7 3.25 6.5 6.25 6.25 8.5 4.5Z
       M5.75 10.25 3 13"
      fill="currentColor"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
:where(.DrPinFilledIcon) {
  display: block;
  flex: none;
  color: inherit;
}
</style>
