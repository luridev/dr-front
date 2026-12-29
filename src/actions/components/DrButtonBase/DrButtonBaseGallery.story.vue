<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from 'vue';
import { DrChevronDownIcon, DrChevronUpIcon, DrCloseIcon, DrPlusIcon, DrRefreshIcon, DrSaveIcon } from '@/icons';
import { DrButton, DrButtonBase, DrCheckbox, DrCheckboxBase, DrSection } from '@/index';
import type { DrButtonAria, DrButtonBaseExposed } from '@/index';

defineOptions({ inheritAttrs: false });

const disabled = ref(false);
const loading = ref(false);
const clicks = ref(0);
const pinned = ref(true);
const expanded = ref(false);
const detailsId = useId();
const detailsButton = useTemplateRef<DrButtonBaseExposed>('detailsButton');

const detailsAria = computed<DrButtonAria>(() => ({
  ariaControls: detailsId,
  ariaExpanded: expanded.value,
}));

function handleClick() {
  clicks.value += 1;
}

function togglePinned() {
  pinned.value = !pinned.value;
}

function toggleDetails() {
  expanded.value = !expanded.value;
}

function closeDetails() {
  expanded.value = false;
  detailsButton.value?.focus({ preventScroll: true });
}
</script>

<template>
  <div class="GalleryExample">
    <DrSection title="Standalone buttons">
      <template #actions>
        <output aria-label="Clicks">{{ clicks }} clicks</output>
      </template>

      <div class="GalleryExample__row">
        <DrCheckbox
          v-model="disabled"
          label="Disabled"
        />

        <DrCheckbox
          v-model="loading"
          label="Loading"
        />
      </div>

      <div class="GalleryExample__row">
        <DrButtonBase
          size="small"
          variant="solid"
          :loading="loading"
          :disabled="disabled"
          @click="handleClick"
        >
          <DrPlusIcon />
          Small · Solid
        </DrButtonBase>

        <DrButtonBase
          state="warning"
          :loading="loading"
          :disabled="disabled"
          @click="handleClick"
        >
          <DrRefreshIcon />
          Medium · Outline
        </DrButtonBase>

        <DrButtonBase
          size="large"
          variant="ghost"
          state="danger"
          :loading="loading"
          :disabled="disabled"
          @click="handleClick"
        >
          <DrCloseIcon />
          Large · Ghost
        </DrButtonBase>
      </div>
    </DrSection>

    <div class="GalleryExample__grid">
      <DrSection title="DrButton">
        <DrButton
          class="DrButtonBaseGallery__save"
          message="This replaces the previous version."
          state="warning"
        >
          <DrSaveIcon />
          Save changes
        </DrButton>
      </DrSection>

      <DrSection title="DrButtonBase">
        <DrButtonBase state="warning">
          <DrSaveIcon />
          Save changes
        </DrButtonBase>
      </DrSection>
    </div>

    <DrSection title="File toolbar">
      <div class="GalleryExample__row">
        <strong>Meeting notes.md</strong>

        <DrButtonBase
          :aria="{ ariaPressed: pinned }"
          variant="ghost"
          @click="togglePinned"
        >
          <DrCheckboxBase :checked="pinned" />
          Pin file
        </DrButtonBase>

        <DrButtonBase
          ref="detailsButton"
          :aria="detailsAria"
          @click="toggleDetails"
          @keydown.esc="closeDetails"
        >
          Details
          <DrChevronUpIcon v-if="expanded" />

          <DrChevronDownIcon v-else />
        </DrButtonBase>
      </div>

      <div
        v-show="expanded"
        :id="detailsId"
        class="GalleryExample__row"
      >
        <span>Markdown · 4 KB · {{ pinned ? 'Pinned' : 'Unpinned' }}</span>

        <DrButtonBase
          size="small"
          @click="closeDetails"
          @keydown.esc="closeDetails"
        >
          Done
        </DrButtonBase>
      </div>

      <span>Open Details, then use Done or Escape to return focus to the button.</span>
    </DrSection>
  </div>
</template>

<style scoped>
  .DrButtonBaseGallery__save {
    width: fit-content;
  }
</style>
