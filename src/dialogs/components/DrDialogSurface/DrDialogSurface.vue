<script setup lang="ts">
import { computed, inject, provide, useId, useTemplateRef } from 'vue';
import DrIconButton from '@/actions/components/DrIconButton/DrIconButton.vue';
import { useDialogTranslation } from '@/dialogs/composables/useDialogTranslation/useDialogTranslation';
import DrCloseIcon from '@/icons/components/DrCloseIcon/DrCloseIcon.generated.vue';
import { dialogReturnFocusKey } from '@/overlays/lib/dialogFocus/dialogFocus';
import { useDialogFocus } from '@/overlays/lib/dialogFocus/useDialogFocus';
import { floatingScopeKey } from '@/overlays/lib/floatingScope/floatingScope';
import type { DrDialogSurfaceProps, DrDialogSurfaceSlots } from '@/dialogs/components/DrDialogSurface/types';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(defineProps<DrDialogSurfaceProps>(), {
  role: 'dialog',
});

const slots = defineSlots<DrDialogSurfaceSlots>();

const t = useDialogTranslation();

const titleId = useId();
const descriptionId = useId();
const heading = useTemplateRef<HTMLElement>('heading');
const dialogElement = useTemplateRef<HTMLElement>('dialogElement');
const floatingTarget = useTemplateRef<HTMLElement>('floatingTarget');
const owner = inject(floatingScopeKey, undefined);
const active = computed(() => owner?.active.value ?? true);

useDialogFocus({
  root: dialogElement,
  initialFocus: (root) => props.initialFocus?.(root),
  defaultFocus: () => props.focusTitle ? heading.value : null,
  active,
  returnFocus: inject(dialogReturnFocusKey, undefined),
});

provide(floatingScopeKey, {
  target: floatingTarget,
  active,
});
</script>

<template>
  <section
    :id="props.id"
    ref="dialogElement"
    class="DrDialogSurface"
    :class="$attrs.class"
    :role="props.role"
    :aria-describedby="props.description == null ? undefined : descriptionId"
    aria-modal="true"
    :aria-labelledby="titleId"
    tabindex="-1"
    data-dr-focus-inset
  >
    <div class="DrDialogSurface__panel">
      <header class="DrDialogSurface__header">
        <h2
          :id="titleId"
          ref="heading"
          class="DrDialogSurface__title"
          :tabindex="props.focusTitle ? -1 : undefined"
        >
          <slot name="title">{{ props.title }}</slot>
        </h2>

        <DrIconButton
          v-if="props.close != null"
          class="DrDialogSurface__close"
          :title="t('dialog.close')"
          @click="props.close"
        >
          <DrCloseIcon :size="20" />
        </DrIconButton>
      </header>

      <div class="DrDialogSurface__body">
        <p
          v-if="props.description != null"
          :id="descriptionId"
          class="DrDialogSurface__description"
        >{{ props.description }}</p>

        <slot />
      </div>

      <footer
        v-if="slots.footer != null"
        class="DrDialogSurface__footer"
      >
        <slot name="footer" />
      </footer>
    </div>

    <div
      ref="floatingTarget"
      class="DrDialogSurface__floating"
    ></div>
  </section>
</template>

<style scoped>
  .DrDialogSurface {
    width: min(var(--dr-dialog-width, 32rem), calc(100vw - var(--dr-space-medium) * 2));
    max-height: calc(100vh - var(--dr-space-medium) * 2);
    max-height: calc(100dvh - var(--dr-space-medium) * 2);
    border-radius: var(--dr-border-radius-dialog);
  }

  .DrDialogSurface__panel {
    display: flex;
    flex-direction: column;
    max-height: inherit;
    overflow: hidden;
    border: 1px solid var(--dr-color-border-primary);
    border-radius: var(--dr-border-radius-dialog);
    background: var(--dr-color-background-primary);
    color: var(--dr-color-text-primary);
    box-shadow: 0 1rem 3rem rgb(0 0 0 / 25%);
  }

  .DrDialogSurface__floating {
    display: contents;
  }

  .DrDialogSurface__header {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    gap: var(--dr-space-medium);
    padding: var(--dr-space-medium);
    border-bottom: 1px solid var(--dr-color-border-primary);
  }

  .DrDialogSurface__title {
    margin: 0;
    font-size: var(--dr-font-size-large);
    line-height: 1.3;
    overflow-wrap: anywhere;
  }

  .DrDialogSurface__close {
    flex: none;
    width: 32px;
    height: 32px;
    border-radius: var(--dr-border-radius-control);
  }

  .DrDialogSurface__close:hover {
    background: var(--dr-color-background-secondary);
  }

  .DrDialogSurface__body {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    overflow: auto;
  }

  .DrDialogSurface__description {
    margin: var(--dr-space-medium);
    overflow-wrap: anywhere;
  }

  .DrDialogSurface__footer {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--dr-space-small);
    padding: var(--dr-space-medium);
    border-top: 1px solid var(--dr-color-border-primary);
  }
</style>
