<script setup lang="ts">
import { ref } from 'vue';
import { buttonSizes, folders } from '@/actions/components/DrButton/config.support';
import { DrArrowLeftIcon, DrCheckIcon, DrCloseIcon, DrPlusIcon, DrRefreshIcon, DrSaveIcon } from '@/icons';
import { DrButton, DrCheckbox, DrIconButton, DrInput, DrOutput, DrSection, DrSelect } from '@/index';
import type { DrButtonState } from '@/actions/components/DrButton/types';

defineOptions({ inheritAttrs: false });

const states: Array<DrButtonState> = ['normal', 'warning', 'danger'];
const disabled = ref(false);
const loading = ref(false);
const clicks = ref(0);
const reviewed = ref(false);
const note = ref('Meeting notes');
const folder = ref('Personal');

function resetForm() {
  note.value = 'Meeting notes';
  folder.value = 'Personal';
}

function handleClick() {
  clicks.value += 1;
}

function toggleReviewed() {
  reviewed.value = !reviewed.value;
}

function handleReset() {
  clicks.value = 0;
}
</script>

<template>
  <div class="GalleryExample">
    <DrSection title="Variants">
      <p class="GalleryExample__output">Hover or hold a button, or focus it and hold Space.</p>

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

      <div
        v-for="state in states"
        :key="state"
        class="GalleryExample__row"
        role="group"
        :aria-label="state"
      >
        <span class="DrButtonGallery__state">{{ state }}</span>

        <DrButton
          variant="solid"
          :state="state"
          :disabled="disabled"
          :loading="loading"
          @click="handleClick"
        >
          <DrCheckIcon />
          Save
        </DrButton>

        <DrButton
          variant="outline"
          :state="state"
          :disabled="disabled"
          :loading="loading"
          @click="handleClick"
        >
          Outline
        </DrButton>

        <DrButton
          variant="ghost"
          :state="state"
          :disabled="disabled"
          :loading="loading"
          @click="handleClick"
        >
          <DrArrowLeftIcon />
          Back
        </DrButton>
      </div>

      <DrOutput>Clicks: {{ clicks }}</DrOutput>
    </DrSection>

    <DrSection title="Button sizes">
      <p class="GalleryExample__output">Each pair uses the same size. The icons scale automatically.</p>

      <div class="GalleryExample__grid DrButtonGallery__sizes">
        <div
          v-for="size in buttonSizes"
          :key="size"
          class="GalleryExample__row DrButtonGallery__pair"
        >
          <span class="DrButtonGallery__state">{{ size }}</span>

          <DrButton
            :size="size"
            :disabled="disabled"
            :loading="loading"
            @click="handleClick"
          >
            <DrPlusIcon />
            Add
          </DrButton>

          <DrIconButton
            class="DrButtonGallery__iconButton"
            :size="size"
            :title="`Add (${size})`"
            :disabled="disabled"
            @click="handleClick"
          >
            <DrPlusIcon />
          </DrIconButton>
        </div>
      </div>

      <div class="GalleryExample__grid DrButtonGallery__sizes">
        <div class="GalleryExample__row DrButtonGallery__pair">
          <span>Medium with a 16 px icon</span>

          <DrIconButton
            class="DrButtonGallery__iconButton"
            size="medium"
            title="Add with a 16 px icon"
            @click="handleClick"
          >
            <DrPlusIcon :size="16" />
          </DrIconButton>
        </div>

        <div class="GalleryExample__row DrButtonGallery__pair">
          <span>Content only</span>

          <DrIconButton
            title="Add without a size"
            @click="handleClick"
          >
            <DrPlusIcon />
          </DrIconButton>
        </div>

        <div class="GalleryExample__row DrButtonGallery__pair">
          <span>Custom 24 px target</span>

          <DrIconButton
            class="DrButtonGallery__compact"
            title="Add compact"
            focus-ring="inside"
            @click="handleClick"
          >
            <DrPlusIcon />
          </DrIconButton>
        </div>
      </div>
    </DrSection>

    <DrSection title="Actions in a form">
      <form
        class="GalleryExample__row DrButtonGallery__form"
        @submit.prevent="handleClick"
      >
        <DrInput
          v-model="note"
          class="DrButtonGallery__field"
          label="Title"
          label-position="left"
          clearable
        />

        <DrSelect
          v-model="folder"
          class="DrButtonGallery__field"
          label="Folder"
          label-position="left"
          :items="folders"
        />

        <DrButton
          type="submit"
          variant="solid"
        >
          <DrSaveIcon />
          Save
        </DrButton>

        <DrIconButton
          class="DrButtonGallery__iconButton"
          size="medium"
          title="Reset form"
          @click="resetForm"
        >
          <DrRefreshIcon />
        </DrIconButton>
      </form>
    </DrSection>

    <DrSection title="Content growth">
      <div class="GalleryExample__row">
        <DrButton
          class="DrButtonGallery__largeText"
          @click="handleClick"
        >Larger text</DrButton>

        <DrButton
          class="DrButtonGallery__narrow"
          @click="handleClick"
        >Save changes to all notes</DrButton>

        <DrIconButton
          class="DrButtonGallery__iconButton"
          size="medium"
          title="Add with a large icon"
          @click="handleClick"
        >
          <DrPlusIcon :size="52" />
        </DrIconButton>
      </div>
    </DrSection>

    <DrSection title="Messages and states">
      <div class="GalleryExample__row DrButtonGallery__messages">
        <DrButton
          class="DrButtonGallery__messageButton"
          state="warning"
          message="Unsaved changes"
          @click="handleClick"
        >
          Continue
        </DrButton>

        <DrButton
          class="DrButtonGallery__messageButton"
          state="danger"
          variant="solid"
          message="Resets all clicks"
          @click="handleReset"
        >
          Reset count
        </DrButton>

        <DrButton disabled>Disabled</DrButton>
      </div>
    </DrSection>

    <DrSection title="Icon buttons">
      <div class="GalleryExample__row">
        <DrIconButton
          class="DrButtonGallery__iconButton"
          title="Reset count"
          size="medium"
          @click="handleReset"
        >
          <DrCloseIcon :size="24" />
        </DrIconButton>

        <DrIconButton
          class="DrButtonGallery__iconButton"
          title="Mark as reviewed"
          size="medium"
          :aria="{ ariaPressed: reviewed }"
          focus-ring="inside"
          @click="toggleReviewed"
        >
          <DrCheckIcon :size="24" />
        </DrIconButton>

        <DrIconButton
          class="DrButtonGallery__iconButton"
          title="Save unavailable"
          size="medium"
          disabled
        >
          <DrCheckIcon :size="24" />
        </DrIconButton>
      </div>
    </DrSection>
  </div>
</template>

<style scoped>
  .DrButtonGallery__state {
    inline-size: 4.5rem;
  }

  .DrButtonGallery__sizes {
    align-items: center;
  }

  .DrButtonGallery__pair {
    flex-wrap: nowrap;
  }

  .DrButtonGallery__messageButton {
    width: fit-content;
  }

  .DrButtonGallery__iconButton,
  .DrButtonGallery__compact {
    border: 1px solid var(--dr-color-border-control);

    &:enabled:hover {
      background-color: var(--dr-color-layer-hover);
    }

    &:enabled:active {
      background-color: var(--dr-color-layer-active);
    }
  }

  .DrButtonGallery__compact {
    flex: none;
    width: 24px;
    height: 24px;
    font-size: 16px;
  }

  .DrButtonGallery__form,
  .DrButtonGallery__messages {
    align-items: flex-start;
  }

  .DrButtonGallery__field {
    flex: 1 1 15rem;
  }

  .DrButtonGallery__largeText {
    font-size: 1.5rem;
    line-height: 1.5;
  }

  .DrButtonGallery__narrow {
    width: 10em;
    max-width: 100%;
  }

  .DrButtonGallery__iconButton[aria-pressed='true'] {
    background: var(--dr-color-background-highlight);
  }

  .DrButtonGallery__iconButton:disabled {
    opacity: var(--dr-opacity-50);
  }
</style>
