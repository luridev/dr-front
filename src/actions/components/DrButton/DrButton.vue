<script setup lang="ts">
import { computed, useId } from 'vue';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type {
  DrButtonEmits,
  DrButtonProps,
  DrButtonState,
  DrButtonVariant,
} from '@/actions/components/DrButton/types';
import type { DrButtonSize } from '@/actions/types';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(defineProps<DrButtonProps>(), {
  type: 'button',
  state: 'normal',
  variant: 'outline',
  size: 'medium',
  focusRing: 'outside',
  disabled: false,
  loading: false,
});

const emit = defineEmits<DrButtonEmits>();

const sizeClasses = {
  small: 'DrButton_size_small',
  medium: 'DrButton_size_medium',
  large: 'DrButton_size_large',
} as const satisfies Record<DrButtonSize, string>;

const variantClasses = {
  solid: 'DrButton_variant_solid',
  outline: 'DrButton_variant_outline',
  ghost: 'DrButton_variant_ghost',
} as const satisfies Record<DrButtonVariant, string>;

const stateClasses = {
  normal: 'DrButtonRoot_state_normal',
  warning: 'DrButtonRoot_state_warning',
  danger: 'DrButtonRoot_state_danger',
} as const satisfies Record<DrButtonState, string>;

const messageId = useId();

const messages = computed<ReadonlyArray<string>>(() =>
  (typeof props.message === 'string' ? [props.message] : (props.message ?? [])).filter(isNonBlankString),
);

const hasMessage = computed(() => messages.value.length > 0);
const isDisabled = computed(() => props.disabled || props.loading);

const describedBy = computed(() => {
  const ids = [props.aria?.ariaDescribedBy, hasMessage.value ? messageId : undefined].filter(isNonBlankString);

  return ids.length === 0 ? undefined : ids.join(' ');
});

const rootClasses = computed(() => [
  stateClasses[props.state],
  {
    DrButtonRoot_withMessage: hasMessage.value,
  },
]);

const buttonClasses = computed(() => [
  variantClasses[props.variant],
  sizeClasses[props.size],
  {
    DrButton_loading: props.loading,
    DrLoadingGlint: props.loading,
  },
]);

function handlePointerdown(event: PointerEvent) {
  emit('pointerdown', event);
}

function handleClick(event: MouseEvent) {
  emit('click', event);
}
</script>

<template>
  <span
    class="DrButtonRoot"
    :class="[rootClasses, $attrs.class]"
  >
    <button
      :id="props.id"
      :form="props.form"
      :title="props.title"
      :tabindex="props.tabindex"
      class="DrButton"
      :class="buttonClasses"
      :type="props.type"
      :disabled="isDisabled"
      :aria-busy="props.loading || undefined"
      :aria-label="props.aria?.ariaLabel"
      :aria-controls="props.aria?.ariaControls"
      :aria-describedby="describedBy"
      :aria-pressed="props.aria?.ariaPressed"
      :aria-expanded="props.aria?.ariaExpanded"
      :aria-haspopup="props.aria?.ariaHasPopup"
      :aria-invalid="props.aria?.ariaInvalid || undefined"
      :data-dr-focus-inset="props.focusRing === 'inside' ? '' : undefined"
      @pointerdown="handlePointerdown"
      @click="handleClick"
    >
      <slot />
    </button>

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

  .DrButtonRoot_state_normal {
    --dr-button-color: var(--dr-color-text-secondary);
    --dr-button-border-color: var(--dr-color-border-control);
    --dr-button-background: var(--dr-color-background-accent);
  }

  .DrButtonRoot_state_warning {
    --dr-button-color: var(--dr-color-text-warning);
    --dr-button-border-color: var(--dr-color-border-warning);
    --dr-button-background: var(--dr-color-background-warning);
  }

  .DrButtonRoot_state_danger {
    --dr-button-color: var(--dr-color-text-danger);
    --dr-button-border-color: var(--dr-color-border-danger);
    --dr-button-background: var(--dr-color-background-danger);
  }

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

  .DrButton:disabled {
    cursor: var(--dr-disabled-cursor);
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
      .DrButtonRoot_state_normal > &.DrButton_variant_solid {
        background-image: linear-gradient(rgb(from var(--dr-button-layer) 255 255 255 / alpha) 0 0);
      }
    }

    @media (forced-colors: active) {
      text-decoration-line: underline;
    }

    @supports (-webkit-hyphens: none) {
      .DrButtonRoot:not(:active) > &:active {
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

  .DrButtonRoot_state_normal > .DrButton_variant_solid {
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
    --dr-loading-glint-color: color-mix(in srgb, currentcolor 13%, transparent);

    cursor: progress;
  }

  .DrButton_variant_ghost.DrButton_loading {
    --dr-loading-glint-color: color-mix(in srgb, currentcolor 10%, transparent);
  }

  .DrButtonRoot_state_normal > .DrButton_variant_solid.DrButton_loading {
    --dr-loading-glint-color: color-mix(in srgb, currentcolor 17%, transparent);
  }

  :is(.DrButtonRoot_state_warning, .DrButtonRoot_state_danger) > .DrButton_loading {
    --dr-loading-glint-color: color-mix(in srgb, var(--dr-button-background) 65%, transparent);
  }

  :is(.DrButtonRoot_state_warning, .DrButtonRoot_state_danger) > .DrButton_variant_solid.DrButton_loading {
    --dr-loading-glint-color: color-mix(in srgb, var(--dr-color-background-secondary) 85%, transparent);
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

  @media (prefers-reduced-motion: reduce), (forced-colors: active) {
    .DrButton_loading {
      border-style: dashed;
    }

    .DrButton_variant_ghost.DrButton_loading {
      border-color: var(--dr-button-border-color);
    }
  }
</style>
