<script setup lang="ts">
import { computed, onMounted, provide, useTemplateRef } from 'vue';
import { compositeTabIndexKey } from '@/collections/keys';
import { drConfigKey } from '@/configuration/keys';
import DrComponent from '@/dynamicComponents/components/DrComponent/DrComponent.vue';
import { drToastKey } from '@/feedback/toasts/keys';
import { layerAncestorsKey } from '@/overlays/keys';
import { dialogReturnFocusKey } from '@/overlays/lib/dialogFocus/dialogFocus';
import { getDocumentModality } from '@/overlays/lib/documentModality/documentModality';
import { floatingScopeKey } from '@/overlays/lib/floatingScope/floatingScope';
import type { DrOverlayLayerProps } from '@/overlays/components/DrOverlayLayer/types';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<DrOverlayLayerProps>();
const layerElement = useTemplateRef<HTMLElement>('layerElement');
const floatingTarget = useTemplateRef<HTMLElement>('floatingTarget');

function resolveReturnFocus(opener: HTMLElement | null) {
  return props.returnFocus === undefined ? opener : props.returnFocus(opener);
}

// eslint-disable-next-line vue/no-setup-props-reactivity-loss -- Capture the registered token of this keyed layer.
const restoreFocus = getDocumentModality(props.layer.document).focusReturnFor(props.layer.token, resolveReturnFocus);

provide(dialogReturnFocusKey, restoreFocus);
provide(compositeTabIndexKey, undefined);
provide(layerAncestorsKey, computed(() => [...(props.layer.context.ancestors ?? []), props.layer.token]));

onMounted(() => {
  if (layerElement.value != null) {
    getDocumentModality(props.layer.document).setLayerElement(props.layer.token, layerElement.value);
  }
});

provide(floatingScopeKey, {
  target: floatingTarget,
  active: computed(() => props.isTopLayer),
});

function handleBackdropPointerdown(event: PointerEvent) {
  if (props.isTopLayer && props.layer.closeOnBackdrop) {
    event.preventDefault();
    props.layer.requestClose();
  }
}

if (props.layer.content != null) {
  provide(drToastKey, props.layer.context.toast);
  provide(drConfigKey, props.layer.context.config);
}

const layerStyle = computed(() => ({ '--dr-overlay-layer-order': props.order }));
</script>

<template>
  <div
    ref="layerElement"
    class="DrOverlayLayer"
    :class="[{ DrOverlayLayer_top: props.isTopLayer }, $attrs.class]"
    :style="layerStyle"
    :inert="props.isTopLayer ? undefined : true"
    :aria-hidden="props.isTopLayer ? undefined : true"
    @pointerdown.self="handleBackdropPointerdown"
  >
    <div class="DrOverlayLayer__content">
      <div class="DrOverlayLayer__contentValue">
        <slot>
          <DrComponent
            v-if="props.layer.content != null"
            :definition="props.layer.content"
          />
        </slot>
      </div>
    </div>

    <div
      ref="floatingTarget"
      class="DrOverlayLayer__floating"
    ></div>
  </div>
</template>

<style scoped>
  .DrOverlayLayer {
    position: fixed;
    z-index: calc(var(--dr-layer-overlay) + var(--dr-overlay-layer-order));
    inset: 0;
    isolation: isolate;
    display: grid;
    background: rgb(0 0 0 / 60%);
    pointer-events: none;
  }

  .DrOverlayLayer_top {
    pointer-events: auto;
  }

  .DrOverlayLayer__content {
    display: flex;
    grid-area: 1 / 1;
    align-items: center;
    justify-content: center;
    min-width: 0;
    min-height: 0;
    padding: var(--dr-space-medium);
    pointer-events: none;
  }

  .DrOverlayLayer__contentValue {
    display: flex;
    max-width: 100%;
    max-height: 100%;
    pointer-events: none;
  }

  .DrOverlayLayer_top .DrOverlayLayer__contentValue {
    pointer-events: auto;
  }

  .DrOverlayLayer__floating {
    display: contents;
  }
</style>
