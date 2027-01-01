<script setup lang="ts">
defineOptions({ inheritAttrs: false });
</script>

<template>
  <hr
    class="DrDivider"
    :class="$attrs.class"
  />
</template>

<style scoped>
  :where(.DrDivider) {
    flex: none;
    width: 100%;
    margin: var(--dr-space-xsmall) 0;
    border: 0;
    border-top: 1px solid var(--dr-color-border-primary);
  }
</style>
