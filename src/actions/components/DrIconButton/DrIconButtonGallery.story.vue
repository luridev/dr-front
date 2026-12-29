<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from 'vue';
import { DrPinFilledIcon, DrPinIcon, DrSettingsIcon } from '@/icons';
import { DrButtonBase, DrCheckboxBase, DrIconButton, DrSection } from '@/index';
import type { DrIconButtonAria, DrIconButtonExposed } from '@/index';

defineOptions({ inheritAttrs: false });

const settingsButton = useTemplateRef<DrIconButtonExposed>('settingsButton');
const settingsId = useId();
const expanded = ref(false);
const pinned = ref(false);
const largeText = ref(false);
const showAuthor = ref(true);

const settingsAria = computed<DrIconButtonAria>(() => ({
  ariaControls: settingsId,
  ariaExpanded: expanded.value,
}));

function togglePinned() {
  pinned.value = !pinned.value;
}

function toggleSettings() {
  expanded.value = !expanded.value;
}

function toggleTextSize() {
  largeText.value = !largeText.value;
}

function toggleAuthor() {
  showAuthor.value = !showAuthor.value;
}

function closeSettings() {
  expanded.value = false;
  settingsButton.value?.focus({ preventScroll: true });
}
</script>

<template>
  <div class="GalleryExample DrIconButtonGallery">
    <article class="GalleryExample__panel">
      <DrSection title="Note preview">
        <template #actions>
          <DrIconButton
            class="DrIconButtonGallery__action"
            title="Pin note"
            size="medium"
            :aria="{ ariaPressed: pinned }"
            @click="togglePinned"
          >
            <DrPinFilledIcon v-if="pinned" />

            <DrPinIcon v-else />
          </DrIconButton>

          <DrIconButton
            ref="settingsButton"
            class="DrIconButtonGallery__action"
            title="Reading settings"
            size="medium"
            :aria="settingsAria"
            @click="toggleSettings"
            @keydown.esc="closeSettings"
          >
            <DrSettingsIcon />
          </DrIconButton>
        </template>

        <fieldset
          v-show="expanded"
          :id="settingsId"
          class="DrIconButtonGallery__settings"
        >
          <legend>Reading settings</legend>

          <div class="GalleryExample__row">
            <DrButtonBase
              variant="ghost"
              size="small"
              :aria="{ ariaPressed: largeText }"
              @click="toggleTextSize"
              @keydown.esc.stop.prevent="closeSettings"
            >
              <DrCheckboxBase :checked="largeText" />
              Larger text
            </DrButtonBase>

            <DrButtonBase
              variant="ghost"
              size="small"
              :aria="{ ariaPressed: showAuthor }"
              @click="toggleAuthor"
              @keydown.esc.stop.prevent="closeSettings"
            >
              <DrCheckboxBase :checked="showAuthor" />
              Show author
            </DrButtonBase>

            <DrButtonBase
              size="small"
              @click="closeSettings"
              @keydown.esc.stop.prevent="closeSettings"
            >
              Done
            </DrButtonBase>
          </div>
        </fieldset>

        <h2 class="DrIconButtonGallery__title">Collecting field notes</h2>

        <span
          v-if="showAuthor"
          class="DrIconButtonGallery__author"
        >By Alex Morgan</span>

        <p
          class="DrIconButtonGallery__text"
          :class="{ DrIconButtonGallery__text_large: largeText }"
        >
          Start with the time and place. Record what you see and hear, then add a quick sketch
          of anything you want to revisit.
        </p>
      </DrSection>
    </article>

    <DrSection title="Keyboard and ARIA">
      <span>
        Use Enter or Space to open Reading settings. Tab to the options, then press Escape
        or choose Done to return focus to the settings button.
      </span>

      <p class="GalleryExample__output">Reading settings · aria-expanded="{{ expanded }}"</p>

      <p class="GalleryExample__output">Pin note · aria-pressed="{{ pinned }}"</p>
    </DrSection>
  </div>
</template>

<style scoped>
  .DrIconButtonGallery {
    max-width: 46rem;
  }

  .DrIconButtonGallery__action {
    border: 1px solid var(--dr-color-border-control);
    color: var(--dr-color-text-secondary);

    &:hover {
      background: var(--dr-color-layer-hover);
    }

    &[aria-expanded='true'],
    &[aria-pressed='true'] {
      color: var(--dr-color-text-accent);
      background: var(--dr-color-background-accent);
    }
  }

  .DrIconButtonGallery__settings {
    min-width: 0;
    margin: 0;
    padding: var(--dr-space-medium);
    border: 1px solid var(--dr-color-border-primary);
    border-radius: var(--dr-border-radius-field);
  }

  .DrIconButtonGallery__title,
  .DrIconButtonGallery__text {
    margin: 0;
  }

  .DrIconButtonGallery__author {
    color: var(--dr-color-text-secondary);
    font-size: var(--dr-font-size-small);
  }

  .DrIconButtonGallery__text {
    line-height: 1.5;
  }

  .DrIconButtonGallery__text_large {
    font-size: var(--dr-font-size-large);
  }
</style>
