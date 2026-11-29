<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId, warn, watch } from 'vue';
import DrDialogSurface from '@/dialogs/components/DrDialogSurface/DrDialogSurface.vue';
import DrOverlayLayer from '@/overlays/components/DrOverlayLayer/DrOverlayLayer.vue';
import { useOverlay } from '@/overlays/composables/useOverlay/useOverlay';
import { modalHostErrors } from '@/overlays/config';
import type { DrDialogEmits, DrDialogProps, DrDialogSlots } from '@/dialogs/components/DrDialog/types';
import type { OverlayHandle } from '@/overlays/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrDialogProps>(), {
  mode: 'dismissible',
});

const emit = defineEmits<DrDialogEmits>();
const slots = defineSlots<DrDialogSlots>();
const overlay = useOverlay();
const generatedId = useId();
const mounted = ref(false);
const handle = shallowRef<OverlayHandle>();
const layer = computed(() => handle.value?.layer);
const isTop = computed(() => layer.value != null && overlay.isTop(layer.value.token));
const order = computed(() => layer.value == null ? 0 : overlay.order(layer.value.token));
const dismissible = computed(() => props.mode === 'dismissible');

let resetRequested = false;

function resetModel() {
  if (mounted.value && props.modelValue && !resetRequested) {
    resetRequested = true;
    emit('update:modelValue', false);
  }
}

function requestClose() {
  if (dismissible.value && isTop.value) {
    emit('update:modelValue', false);
  }
}

watch(
  [mounted, () => props.modelValue, overlay.isActive, overlay.getModalReadiness],
  ([isMounted, open, active, readiness]) => {
    if (!open) {
      resetRequested = false;
      handle.value?.close();

      return;
    }

    if (!isMounted || resetRequested || handle.value != null) {
      return;
    }

    if (!active) {
      resetModel();

      return;
    }

    if (readiness === 'pending') {
      return;
    }

    if (readiness !== 'ready') {
      warn(modalHostErrors[readiness]);
      resetModel();

      return;
    }

    handle.value = overlay.open({
      closeOnBackdrop: true,
      onRequestClose: requestClose,
      onClose() {
        handle.value = undefined;
        resetModel();
      },
    });
  },
  { flush: 'post' },
);

onMounted(() => {
  mounted.value = true;
});

onBeforeUnmount(() => {
  mounted.value = false;
});
</script>

<!-- eslint-disable-next-line vue/no-root-v-if -- A closed dialog renders only Vue's placeholder. -->
<template>
  <Teleport
    v-if="layer != null && overlay.portalTarget.value != null"
    :to="overlay.portalTarget.value"
  >
    <DrOverlayLayer
      :key="layer.uid"
      :layer="layer"
      :is-top-layer="isTop"
      :order="order"
      :return-focus="props.returnFocus"
    >
      <DrDialogSurface
        :id="props.id ?? generatedId"
        :class="$attrs.class"
        :title="props.title"
        :description="props.description"
        :role="props.aria?.role"
        :initial-focus="props.initialFocus"
        :close="dismissible ? requestClose : undefined"
        focus-title
      >
        <slot />

        <template
          v-if="slots.footer != null"
          #footer
        >
          <slot name="footer" />
        </template>
      </DrDialogSurface>
    </DrOverlayLayer>
  </Teleport>
</template>
