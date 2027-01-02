<script setup lang="ts">
import { computed, inject, useTemplateRef } from 'vue';
import { buttonDefaults } from '@/actions/components/DrButtonBase/config';
import { bindButtonEvent } from '@/actions/lib/bindButtonEvent/bindButtonEvent';
import { createButtonHandle } from '@/actions/lib/createButtonHandle/createButtonHandle';
import { compositeTabIndexKey } from '@/collections/keys';
import type { DrButtonBaseEmits, DrButtonBaseExposed, DrButtonBaseProps } from '@/actions/components/DrButtonBase/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrButtonBaseProps>(), buttonDefaults);
const emit = defineEmits<DrButtonBaseEmits>();

const compositeTabIndex = inject(compositeTabIndexKey, undefined);
const emitClick = bindButtonEvent('click', emit);
const emitPointerdown = bindButtonEvent('pointerdown', emit);
const emitKeydown = bindButtonEvent('keydown', emit);
const emitFocus = bindButtonEvent('focus', emit);
const emitBlur = bindButtonEvent('blur', emit);

const button = useTemplateRef<HTMLButtonElement>('button');

const buttonClasses = computed(() => [
  `DrButtonBase_state_${props.state}`,
  `DrButton_variant_${props.variant}`,
  `DrButton_size_${props.size}`,
  {
    DrButton_loading: props.loading,
    DrLoadingGlint: props.loading,
  },
]);

defineExpose<DrButtonBaseExposed>(createButtonHandle(button));
</script>

<template>
  <button
    :id="props.id"
    ref="button"
    :form="props.form"
    :title="props.title"
    :tabindex="compositeTabIndex ?? props.tabindex"
    class="DrButton DrButtonBase"
    :class="[buttonClasses, $attrs.class]"
    :type="props.type"
    :disabled="props.disabled || props.loading"
    :role="props.aria?.role"
    :aria-busy="props.loading || undefined"
    :aria-label="props.aria?.ariaLabel"
    :aria-labelledby="props.aria?.ariaLabelledBy"
    :aria-controls="props.aria?.ariaControls"
    :aria-describedby="props.aria?.ariaDescribedBy"
    :aria-pressed="props.aria?.ariaPressed"
    :aria-expanded="props.aria?.ariaExpanded"
    :aria-haspopup="props.aria?.ariaHasPopup"
    :aria-activedescendant="props.aria?.ariaActiveDescendant"
    :aria-invalid="props.aria?.ariaInvalid || undefined"
    :data-dr-focus-inset="props.focusRing === 'inside' ? '' : undefined"
    @pointerdown="emitPointerdown"
    @click="emitClick"
    @keydown="emitKeydown"
    @focus="emitFocus"
    @blur="emitBlur"
  >
    <slot />
  </button>
</template>

<style scoped>
  .DrButton {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--dr-space-xsmall);
    width: fit-content;
    border: 1px solid var(--dr-button-border-color);
    border-radius: var(--dr-border-radius-control);
    color: var(--dr-button-color);
    font: inherit;
    text-decoration: none;
    cursor: pointer;
    transition:
      opacity 0.2s ease,
      background-color 0.2s ease,
      border-color 0.2s ease;
  }

  .DrButton[data-dr-focus-inset]:focus-visible {
    outline-color: currentcolor;
  }

  .DrButton:enabled:where(:hover:not(:focus-visible), :active) {
    --dr-button-layer: var(--dr-color-layer-hover);

    background-image: linear-gradient(var(--dr-button-layer) 0 0);

    &:active {
      --dr-button-layer: var(--dr-color-layer-active);

      @media (forced-colors: active) {
        text-decoration-style: double;
      }
    }

    /* stylelint-disable-next-line plugin/use-baseline -- Target Firefox 127 lacks relative rgb() until 128. */
    @supports (color: rgb(from black 255 255 255 / alpha)) {
      &.DrButtonBase_state_normal.DrButton_variant_solid {
        background-image: linear-gradient(rgb(from var(--dr-button-layer) 255 255 255 / alpha) 0 0);
      }
    }

    @media (forced-colors: active) {
      text-decoration-line: underline;
    }

    @supports (-webkit-hyphens: none) {
      :not(:active) > &:active {
        --dr-button-layer: var(--dr-color-layer-hover);

        text-decoration-style: solid;

        &:not(:hover),
        &:focus-visible {
          background-image: none;
          text-decoration-line: none;
        }
      }
    }
  }

  .DrButton:disabled:not(.DrButton_loading) {
    cursor: var(--dr-disabled-cursor);
    opacity: var(--dr-opacity-50);
  }

  .DrButton_size_small {
    min-height: var(--dr-control-size-small);
    padding: var(--dr-space-xsmall) var(--dr-space-small);
    font-size: var(--dr-font-size-small);
  }

  .DrButton_size_medium {
    min-height: var(--dr-control-size-medium);
    padding: var(--dr-space-small) var(--dr-space-medium);
  }

  .DrButton_size_large {
    min-height: var(--dr-control-size-large);
    padding: var(--dr-space-medium) var(--dr-space-large);
    font-size: var(--dr-font-size-medium);
  }

  .DrButton_variant_solid {
    background-color: var(--dr-button-background);
  }

  .DrButtonBase_state_normal.DrButton_variant_solid {
    border-color: var(--dr-color-border-accent);
    color: var(--dr-color-text-accent);
  }

  .DrButton_variant_outline {
    background-color: var(--dr-color-background-secondary);
  }

  .DrButton_variant_ghost {
    border-color: transparent;
    background-color: transparent;
  }

  .DrButton_loading {
    --dr-loading-glint-color: color-mix(in srgb, currentcolor 11.25%, transparent);

    cursor: progress;
  }

  @media (prefers-reduced-motion: reduce), (forced-colors: active) {
    .DrButton_loading {
      border-style: dashed;
    }

    .DrButton_variant_ghost.DrButton_loading {
      border-color: var(--dr-button-border-color);
    }
  }
</style>
