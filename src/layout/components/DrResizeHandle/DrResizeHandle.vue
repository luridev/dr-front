<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue';
import type { DrResizeHandleEmits, DrResizeHandleProps, ResizeGesture } from '@/layout/components/DrResizeHandle/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrResizeHandleProps>(), {
  orientation: 'vertical',
  side: 'start',
  step: 10,
  disabled: false,
});

const emit = defineEmits<DrResizeHandleEmits>();
const handle = useTemplateRef<HTMLDivElement>('handle');
const gesture = ref<ResizeGesture>();
const vertical = computed(() => props.orientation === 'vertical');
const current = computed(() => gesture.value?.value ?? clamp(props.value));

const handleClasses = computed(() => [
  `DrResizeHandle_${props.orientation}`,
  { DrResizeHandle_active: gesture.value !== undefined },
]);

function clamp(value: number) {
  return Math.min(props.max, Math.max(props.min, value));
}

function direction(element: HTMLElement) {
  const rtl = vertical.value && getComputedStyle(element).direction === 'rtl';

  return (props.side === 'start') !== rtl ? 1 : -1;
}

function coordinate(event: PointerEvent) {
  return vertical.value ? event.clientX : event.clientY;
}

function pointerValue(event: PointerEvent, drag: ResizeGesture) {
  return clamp(drag.initial + (coordinate(event) - drag.origin) * drag.direction);
}

function handlePointerDown(event: PointerEvent) {
  const element = handle.value;

  if (props.disabled || gesture.value !== undefined || !event.isPrimary || event.button !== 0 || element === null) {
    return;
  }

  event.preventDefault();
  element.setPointerCapture(event.pointerId);

  gesture.value = {
    pointerId: event.pointerId,
    origin: coordinate(event),
    direction: direction(element),
    initial: current.value,
    value: current.value,
  };
}

function handlePointerMove(event: PointerEvent) {
  const drag = gesture.value;

  if (drag?.pointerId !== event.pointerId) {
    return;
  }

  const value = pointerValue(event, drag);

  if (value !== drag.value) {
    drag.value = value;
    emit('preview', value);
  }
}

function finish(value?: number) {
  const drag = gesture.value;

  if (drag === undefined) {
    return;
  }

  gesture.value = undefined;

  if (handle.value?.hasPointerCapture(drag.pointerId) === true) {
    handle.value.releasePointerCapture(drag.pointerId);
  }

  if (value !== undefined && value !== drag.initial) {
    emit('change', value);
  }

  emit('preview', null);
}

function handlePointerEnd(event: PointerEvent) {
  const drag = gesture.value;

  if (drag?.pointerId === event.pointerId) {
    finish(event.type === 'pointerup' ? pointerValue(event, drag) : undefined);
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (props.disabled || gesture.value !== undefined || handle.value === null) {
    return;
  }

  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return;
  }

  let value: number;

  if (event.key === 'Home') {
    value = props.min;
  } else if (event.key === 'End') {
    value = props.max;
  } else if (event.key === (vertical.value ? 'ArrowRight' : 'ArrowDown')) {
    value = clamp(current.value + direction(handle.value) * props.step);
  } else if (event.key === (vertical.value ? 'ArrowLeft' : 'ArrowUp')) {
    value = clamp(current.value - direction(handle.value) * props.step);
  } else {
    return;
  }

  event.preventDefault();

  if (value !== current.value) {
    emit('change', value);
  }
}

watch([
  () => props.disabled,
  () => props.value,
  () => props.min,
  () => props.max,
  () => props.step,
  () => props.orientation,
  () => props.side,
  () => props.aria.ariaControls,
], () => {
  finish();

  if (props.disabled) {
    handle.value?.blur();
  }
});

onBeforeUnmount(finish);
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- Focusable separator widget. -->
  <div
    ref="handle"
    class="DrResizeHandle"
    :class="[handleClasses, $attrs.class]"
    role="separator"
    :tabindex="props.disabled ? undefined : 0"
    :aria-disabled="props.disabled || undefined"
    :aria-label="props.aria.ariaLabel"
    :aria-controls="props.aria.ariaControls"
    :aria-orientation="props.orientation"
    :aria-valuemin="props.min"
    :aria-valuemax="props.max"
    :aria-valuenow="current"
    data-dr-focus-inset
    @keydown="handleKeydown"
    @pointerdown="handlePointerDown"
    @pointermove="handlePointerMove"
    @pointerup="handlePointerEnd"
    @pointercancel="handlePointerEnd"
    @lostpointercapture="handlePointerEnd"
  ></div>
</template>

<style scoped>
  .DrResizeHandle {
    --dr-resize-handle-line: 1px;
    --dr-resize-handle-size: 13px;

    display: grid;
    flex: none;
    align-self: stretch;
  }

  .DrResizeHandle::before {
    border: 0 solid var(--dr-color-border-control);
    content: '';
  }

  .DrResizeHandle_vertical {
    inline-size: var(--dr-resize-handle-size);
    cursor: col-resize;
  }

  .DrResizeHandle_vertical::before {
    justify-self: center;
    border-inline-start-width: var(--dr-resize-handle-line);
  }

  .DrResizeHandle_horizontal {
    block-size: var(--dr-resize-handle-size);
    cursor: row-resize;
  }

  .DrResizeHandle_horizontal::before {
    align-self: center;
    border-block-start-width: var(--dr-resize-handle-line);
  }

  .DrResizeHandle:not([aria-disabled]) {
    touch-action: none;
  }

  .DrResizeHandle[aria-disabled] {
    cursor: var(--dr-disabled-cursor);
    opacity: var(--dr-opacity-50);
  }

  .DrResizeHandle:where(:not([aria-disabled])):hover,
  .DrResizeHandle_active {
    --dr-resize-handle-line: 3px;
  }

  .DrResizeHandle:where(:not([aria-disabled])):hover::before,
  .DrResizeHandle_active::before {
    border-color: var(--dr-color-indicator);
  }

  .DrResizeHandle:focus-visible::before {
    border-color: var(--dr-color-focus);
  }

  @media (any-pointer: coarse) {
    .DrResizeHandle {
      --dr-resize-handle-size: 25px;
    }
  }

  @media (forced-colors: active) {
    .DrResizeHandle[aria-disabled] {
      opacity: 1;
    }

    .DrResizeHandle[aria-disabled]::before {
      border-color: GrayText;
    }
  }
</style>
