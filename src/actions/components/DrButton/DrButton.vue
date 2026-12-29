<script setup lang="ts">
import { computed, useId } from 'vue';
import { buttonDefaults } from '@/actions/components/DrButtonBase/config';
import DrButtonBase from '@/actions/components/DrButtonBase/DrButtonBase.vue';
import { bindButtonEvent } from '@/actions/lib/bindButtonEvent/bindButtonEvent';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type { DrButtonAria, DrButtonEmits, DrButtonProps } from '@/actions/components/DrButton/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrButtonProps>(), buttonDefaults);
const emit = defineEmits<DrButtonEmits>();
const emitClick = bindButtonEvent('click', emit);
const emitPointerdown = bindButtonEvent('pointerdown', emit);

const messageId = useId();

const messages = computed<ReadonlyArray<string>>(() =>
  (typeof props.message === 'string' ? [props.message] : (props.message ?? [])).filter(isNonBlankString),
);

const hasMessage = computed(() => messages.value.length > 0);

const buttonAria = computed<DrButtonAria>(() => {
  const ids = [props.aria?.ariaDescribedBy, hasMessage.value ? messageId : undefined].filter(isNonBlankString);

  return { ...props.aria, ariaDescribedBy: ids.length === 0 ? undefined : ids.join(' ') };
});

const rootClasses = computed(() => [
  `DrButtonRoot_state_${props.state}`,
  { DrButtonRoot_withMessage: hasMessage.value },
]);
</script>

<template>
  <span
    class="DrButtonRoot"
    :class="[rootClasses, $attrs.class]"
  >
    <DrButtonBase
      :id="props.id"
      :form="props.form"
      :title="props.title"
      :tabindex="props.tabindex"
      :type="props.type"
      :state="props.state"
      :variant="props.variant"
      :size="props.size"
      :disabled="props.disabled"
      :loading="props.loading"
      :focus-ring="props.focusRing"
      :aria="buttonAria"
      @pointerdown="emitPointerdown"
      @click="emitClick"
    >
      <slot />
    </DrButtonBase>

    <span
      v-if="hasMessage"
      :id="messageId"
      class="DrButtonRoot__message"
    >
      <span
        v-for="(messageText, index) in messages"
        :key="index"
        class="DrButtonRoot__messageItem"
      >
        {{ messageText }}
      </span>
    </span>
  </span>
</template>

<style scoped>
  .DrButtonRoot {
    display: inline-grid;
    justify-items: center;
    width: fit-content;
    min-width: 0;
  }

  .DrButtonRoot_withMessage {
    width: 100%;
    gap: var(--dr-space-small);
  }

  .DrButtonRoot__message {
    max-width: 100%;
    color: var(--dr-button-color);
    font-size: var(--dr-font-size-small);
    text-align: center;
    white-space: pre-line;
    overflow-wrap: anywhere;
  }

  .DrButtonRoot__messageItem {
    display: block;
  }
</style>
