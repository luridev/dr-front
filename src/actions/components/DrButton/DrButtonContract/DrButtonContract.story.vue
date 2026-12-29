<script setup lang="ts">
import { computed, ref } from 'vue';
import { DrCloseIcon } from '@/icons';
import { DrButton, DrButtonBase, DrIconButton } from '@/index';
import type { DrButtonContractProps } from '@/actions/components/DrButton/DrButtonContract/types.support';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrButtonContractProps>(), {
  incomingClass: 'DrButtonContract__incoming',
  conditionalClass: true,
  message: '',
});

const consumerClasses = computed(() => [
  props.incomingClass,
  { DrButtonContract__conditional: props.conditionalClass },
]);

const clicks = ref(0);
const pointerdowns = ref(0);
const unexpectedEvents = ref(0);

const ignoredAttrs = {
  style: 'opacity: 0.25;',
  'data-attrs-probe': 'unexpected',
  'data-dr-focus-inset': 'unexpected',
  'aria-description': 'Unexpected description',
  name: 'unexpected-name',
  onMousedown: handleUnexpectedMousedown,
};

function handleClick(): void {
  clicks.value += 1;
}

function handlePointerdown(): void {
  pointerdowns.value += 1;
}

function handleUnexpectedMousedown(): void {
  unexpectedEvents.value += 1;
}
</script>

<template>
  <DrButton
    v-bind="ignoredAttrs"
    id="contract-button"
    :class="consumerClasses"
    :size="props.size"
    :title="props.title"
    :tabindex="props.tabindex"
    :aria="props.aria ?? {}"
    :message="props.message"
    :disabled="props.disabled"
    :loading="props.loading"
    :focus-ring="props.focusRing"
    @click="handleClick"
    @pointerdown="handlePointerdown"
  >
    Action
  </DrButton>

  <DrButtonBase
    v-bind="ignoredAttrs"
    id="contract-base"
    :class="consumerClasses"
    :disabled="props.disabled"
    :loading="props.loading"
  >
    Standalone
  </DrButtonBase>

  <DrIconButton
    v-bind="ignoredAttrs"
    id="contract-icon"
    :class="props.iconClass"
    :size="props.size"
    :title="props.title ?? 'Icon action'"
    :tabindex="props.tabindex"
    :aria="props.aria"
    :disabled="props.disabled"
    :focus-ring="props.focusRing"
    @click="handleClick"
    @pointerdown="handlePointerdown"
  >
    <DrCloseIcon :size="props.iconSize" />
  </DrIconButton>

  <p id="action-hint">External hint</p>

  <p
    id="action-result"
    data-testid="clicks"
  >{{ clicks }}</p>

  <p data-testid="pointerdowns">{{ pointerdowns }}</p>

  <p data-testid="unexpected-events">{{ unexpectedEvents }}</p>
</template>
