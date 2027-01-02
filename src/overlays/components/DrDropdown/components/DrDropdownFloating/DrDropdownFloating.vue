<script setup lang="ts">
import { isFocusable, tabbable } from 'tabbable';
import { computed, inject, nextTick, onBeforeUnmount, onMounted, provide, useTemplateRef, watch } from 'vue';
import { compositeTabIndexKey } from '@/collections/keys';
import { isComposingKey } from '@/keyboard/lib/isComposingKey/isComposingKey';
import DrDropdownContent from '@/overlays/components/DrDropdown/components/DrDropdownFloating/DrDropdownContent/DrDropdownContent.vue';
import { useFloatingPanel } from '@/overlays/composables/useFloatingPanel/useFloatingPanel';
import { layerAncestorsKey } from '@/overlays/keys';
import type { DrDropdownFloatingEmits, DrDropdownFloatingProps } from '@/overlays/components/DrDropdown/components/DrDropdownFloating/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrDropdownFloatingProps>();
const emit = defineEmits<DrDropdownFloatingEmits>();
const region = useTemplateRef<HTMLElement>('region');
const panel = useTemplateRef<HTMLElement>('panel');
const anchor = computed(() => props.session.anchor);
const dialog = computed(() => props.session.connection.popup === 'dialog');
const mounted = computed(() => region.value != null);
const scope = { target: region, active: computed(() => mounted.value && !props.suspended) };

// Teleport preserves Vue ancestry even when a modal has a separate DOM portal.
const ancestors = inject(layerAncestorsKey, undefined);
provide(compositeTabIndexKey, undefined);
provide(layerAncestorsKey, computed(() => [...(ancestors?.value ?? []), props.session.token]));

const { floatingStyles, isPositioned, placement, update } = useFloatingPanel({
  reference: anchor,
  panel,
  open: mounted,
  placement: () => props.placement,
  onHidden: () => { emit('hidden'); },
  applySize({ availableWidth, availableHeight, elements, rects }) {
    const { style } = elements.floating;
    const width = props.width === 'anchor' ? rects.reference.width : props.width;
    style.width = width === 'content' ? 'max-content' : `${width}px`;
    style.setProperty('--dr-dropdown-anchor-width', `${rects.reference.width}px`);
    style.setProperty('--dr-dropdown-available-width', `${Math.max(0, availableWidth)}px`);
    style.setProperty('--dr-dropdown-available-height', `${Math.max(0, availableHeight)}px`);
  },
});

watch(() => props.width, update);

const panelStyle = computed(() => ({
  ...floatingStyles.value,
  visibility: isPositioned.value ? 'visible' as const : 'hidden' as const,
}));

watch(isPositioned, async (ready) => {
  if (!ready || props.session.connection.focus === 'trigger') {
    return;
  }

  await nextTick();
  const root = panel.value;

  if (root != null && !props.suspended) {
    const marked = root.querySelector<HTMLElement>('[data-dr-dialog-initial-focus], [autofocus]');
    const target = marked != null && isFocusable(marked) ? marked : tabbable(root)[0] ?? root;
    target.focus({ preventScroll: true });
  }
});

function handleOutside(event: Event) {
  const path = event.composedPath();

  if (!event.defaultPrevented && region.value != null && !path.includes(region.value) &&
    !path.includes(props.session.trigger) && !path.includes(anchor.value)) {
    emit('leave');
  }
}

function handleTriggerMousedown(event: MouseEvent) {
  // Keep the open select-only trigger focused until click toggles the popup.
  if (event.button === 0) {
    event.preventDefault();
  }
}

function handleTriggerFocusout(event: FocusEvent) {
  const { connection, trigger } = props.session;

  // blur() and entering an iframe can leave a combobox without a document focusin.
  if (connection.focus === 'trigger' && event.relatedTarget == null && !trigger.matches(':disabled')) {
    emit('leave');
  }
}

onMounted(() => {
  const document = anchor.value.ownerDocument;

  if (props.session.selectOnly) {
    props.session.trigger.addEventListener('mousedown', handleTriggerMousedown);
  }

  props.session.trigger.addEventListener('focusout', handleTriggerFocusout);
  document.addEventListener('pointerdown', handleOutside);
  document.addEventListener('focusin', handleOutside, true);
});

onBeforeUnmount(() => {
  const document = anchor.value.ownerDocument;

  props.session.trigger.removeEventListener('mousedown', handleTriggerMousedown);
  props.session.trigger.removeEventListener('focusout', handleTriggerFocusout);
  document.removeEventListener('pointerdown', handleOutside);
  document.removeEventListener('focusin', handleOutside, true);
});

function resolveTabTarget(event: KeyboardEvent) {
  const { trigger } = props.session;

  if (event.shiftKey && dialog.value) {
    event.preventDefault();

    return trigger;
  }

  const modal = trigger.closest('[aria-modal="true"]');

  if (modal == null) {
    // Outside a modal, let the browser continue from the trigger, including at the document boundary.
    return trigger;
  }

  event.preventDefault();
  const stops = tabbable(modal).filter((stop) => region.value?.contains(stop) !== true);
  const index = stops.indexOf(trigger);

  if (event.shiftKey) {
    return stops.at(index > 0 ? index - 1 : -1) ?? trigger;
  }

  return stops[index + 1] ?? stops[0] ?? trigger;
}

function handleKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || isComposingKey(event)) {
    return;
  }

  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    props.session.connection.close();

    return;
  }

  if (event.key === 'Tab' && panel.value != null) {
    const stops = tabbable(panel.value);
    const edge = event.shiftKey ? stops[0] : stops.at(-1);

    if (edge == null || event.target === edge || event.target === panel.value) {
      resolveTabTarget(event).focus({ preventScroll: true });
      emit('leave');
    }
  }
}

// Render the actual consumer slot independently of positioning and trigger ARIA updates.
function Content() {
  const { connection } = props.session;

  return props.content?.({ connection, close: connection.close.bind(connection), modal: false });
}
</script>

<template>
  <div
    ref="region"
    class="DrDropdown__region"
    :inert="props.suspended"
    :dir="props.session.direction"
  >
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- Panel Tab and Escape. -->
    <div
      :id="dialog ? props.id : undefined"
      ref="panel"
      class="DrDropdown"
      :class="$attrs.class"
      :role="dialog ? 'dialog' : undefined"
      :aria-label="dialog ? props.title : undefined"
      :style="panelStyle"
      :data-placement="placement"
      tabindex="-1"
      data-dr-focus-inset
      @keydown="handleKeydown"
    >
      <DrDropdownContent :scope="scope">
        <Content />
      </DrDropdownContent>
    </div>
  </div>
</template>

<style scoped>
  .DrDropdown__region {
    display: contents;
  }

  .DrDropdown {
    z-index: var(--dr-layer-floating);
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    max-width: var(--dr-dropdown-available-width);
    max-height: var(--dr-dropdown-available-height);
    overflow: auto;
    border: 1px solid var(--dr-color-border-primary);
    border-radius: var(--dr-border-radius-surface);
    background: var(--dr-color-background-primary);
    color: var(--dr-color-text-primary);
    box-shadow: 0 var(--dr-space-small) var(--dr-space-large) rgb(0 0 0 / 18%);
  }
</style>
