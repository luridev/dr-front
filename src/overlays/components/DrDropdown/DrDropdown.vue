<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import DrDialogSurface from '@/dialogs/components/DrDialogSurface/DrDialogSurface.vue';
import { useDialogTranslation } from '@/dialogs/composables/useDialogTranslation/useDialogTranslation';
import DrDropdownFloating from '@/overlays/components/DrDropdown/components/DrDropdownFloating/DrDropdownFloating.vue';
import { useDrDropdown } from '@/overlays/components/DrDropdown/composables/useDrDropdown/useDrDropdown';
import { useDropdownTrigger } from '@/overlays/components/DrDropdown/composables/useDropdownTrigger/useDropdownTrigger';
import { getDropdownLabel } from '@/overlays/components/DrDropdown/lib/getDropdownLabel/getDropdownLabel';
import DrOverlayLayer from '@/overlays/components/DrOverlayLayer/DrOverlayLayer.vue';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type {
  DrDropdownEmits,
  DrDropdownExposed,
  DrDropdownProps,
  DrDropdownSlots,
  TriggerRefValue,
} from '@/overlays/components/DrDropdown/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrDropdownProps>(), {
  open: undefined,
  placement: 'bottom-start',
  width: 'content',
});

const emit = defineEmits<DrDropdownEmits>();
defineSlots<DrDropdownSlots>();

const source = shallowRef<TriggerRefValue>(null);

const trigger = computed(() => {
  const instance = source.value;
  const element = instance != null && 'element' in instance ? instance.element : instance;

  return typeof HTMLElement !== 'undefined' && element instanceof HTMLElement ? element : null;
});

const dropdown = useDrDropdown(props, trigger, emit);
const { session, dialogId, overlay, layer, portalTarget, show, close, focus } = dropdown;
const binding = useDropdownTrigger(source, trigger, dropdown);
const t = useDialogTranslation();
const title = computed(() => isNonBlankString(props.title) ? props.title : undefined);

const dialogTitle = computed(() => {
  if (title.value != null) {
    return title.value;
  }

  const current = session.value;

  if (current == null || (current.modal == null && current.connection.popup !== 'dialog')) {
    return '';
  }

  return getDropdownLabel(current.trigger) ?? t('dialog.options');
});

const top = computed(() => layer.value != null && overlay.isTop(layer.value.token));
const order = computed(() => layer.value == null ? 0 : overlay.order(layer.value.token));

defineExpose<DrDropdownExposed>({ show, close, focus });
</script>

<template>
  <slot
    name="trigger"
    v-bind="binding"
  />

  <Teleport
    v-if="session != null && layer != null && overlay.portalTarget.value != null"
    :to="overlay.portalTarget.value"
  >
    <DrOverlayLayer
      :key="layer.uid"
      :layer="layer"
      :is-top-layer="top"
      :order="order"
    >
      <DrDialogSurface
        :id="dialogId"
        :class="$attrs.class"
        :title="dialogTitle"
        :hide-title="title == null"
        :close="close"
        focus-title
      >
        <slot
          :connection="session.connection"
          :close="session.connection.close"
          :modal="true"
        />
      </DrDialogSurface>
    </DrOverlayLayer>
  </Teleport>

  <Teleport
    v-else-if="session != null && portalTarget != null"
    :to="portalTarget"
  >
    <DrDropdownFloating
      :id="dialogId"
      :class="$attrs.class"
      :session="session"
      :suspended="dropdown.suspended.value"
      :title="dialogTitle"
      :placement="props.placement"
      :width="props.width"
      @leave="dropdown.leave"
      @hidden="dropdown.invalidate"
    >
      <slot
        :connection="session.connection"
        :close="session.connection.close"
        :modal="false"
      />
    </DrDropdownFloating>
  </Teleport>
</template>
