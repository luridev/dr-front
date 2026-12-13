<!-- Generated from src/assets/icons/system/settings.svg by generate:icons. Do not edit. -->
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
    class="DrSettingsIcon"
    :class="$attrs.class"
    aria-hidden="true"
    focusable="false"
    :width="props.size ?? '1em'"
    :height="props.size ?? '1em'"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
  >
    <path
      d="M6.65 2h2.7l.35 1.65 1.15.65 1.6-.5 1.35 2.35-1.25 1.1
       v1.5l1.25 1.1-1.35 2.35-1.6-.5-1.15.65L9.35 14h-2.7
       l-.35-1.65-1.15-.65-1.6.5-1.35-2.35 1.25-1.1v-1.5
       L2.2 6.15 3.55 3.8l1.6.5 1.15-.65Z
       M10 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
:where(.DrSettingsIcon) {
  display: block;
  flex: none;
  color: inherit;
}
</style>
