<script setup lang="ts">
import { computed } from 'vue';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type { DrMessageProps } from '@/feedback/components/DrMessage/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrMessageProps>(), {
  variant: 'info',
  align: 'start',
});

const rootClasses = computed(() => [
  `DrMessage_variant_${props.variant}`,
  `DrMessage_align_${props.align}`,
]);

const hasTitle = computed(() => isNonBlankString(props.title));
const hasNote = computed(() => isNonBlankString(props.note));
</script>

<template>
  <div
    class="DrMessage"
    :class="[rootClasses, $attrs.class]"
    :role="props.aria?.role"
  >
    <p
      v-if="hasTitle"
      class="DrMessage__title"
    >
      {{ props.title }}
    </p>

    <p class="DrMessage__message">
      {{ props.message }}
    </p>

    <p
      v-if="hasNote"
      class="DrMessage__note"
    >
      {{ props.note }}
    </p>
  </div>
</template>

<style scoped>
  .DrMessage {
    display: flex;
    flex-direction: column;
    gap: var(--dr-space-xsmall);
    min-width: 0;
    padding: var(--dr-space-small) var(--dr-space-medium);
    font-family: var(--dr-font-family-base);
    font-size: var(--dr-font-size-medium);
    overflow-wrap: anywhere;
    white-space: pre-line;
  }

  .DrMessage_align_start {
    text-align: start;
  }

  .DrMessage_align_center {
    text-align: center;
  }

  .DrMessage__title,
  .DrMessage__message,
  .DrMessage__note {
    margin: 0;
  }

  .DrMessage__title {
    font-weight: 700;
  }

  .DrMessage__note {
    font-size: var(--dr-font-size-small);
  }

  .DrMessage_variant_info {
    color: var(--dr-color-text-secondary);
  }

  .DrMessage_variant_info .DrMessage__title {
    color: var(--dr-color-text-primary);
  }

  .DrMessage_variant_success {
    color: var(--dr-color-text-success);
  }

  .DrMessage_variant_warning {
    color: var(--dr-color-text-warning);
  }

  .DrMessage_variant_error {
    color: var(--dr-color-text-danger);
  }
</style>
