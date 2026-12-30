<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import { DrFolderOpenIcon, DrRefreshIcon, DrSearchIcon } from '@/icons';
import { DrButtonBase, DrControl, DrIconButton, DrInput, DrInputBase, DrSection } from '@/index';
import type { DrInputBaseExposed } from '@/index';

defineOptions({ inheritAttrs: false });

const files = ['field-notes.md', 'meeting-notes.md', 'reading-list.md', 'sketches.md'];
const query = ref('notes');
const matches = computed(() => files.filter((file) => file.includes(query.value.trim().toLowerCase())));

const folder = ref('Research');
const state = computed(() => folder.value.trim() === '' ? 'error' : 'normal');
const message = computed(() => state.value === 'error' ? 'Enter a folder name.' : 'Shared by both fields.');

const editor = useTemplateRef<DrInputBaseExposed>('editor');
const originalName = 'field-notes';
const filename = ref(originalName);

function selectName() {
  editor.value?.focus({ preventScroll: true });
  editor.value?.element?.select();
}

function focusEnd() {
  editor.value?.focus({ preventScroll: true });
  editor.value?.setCaretToEnd();
}

async function restoreName() {
  filename.value = originalName;
  await nextTick();
  focusEnd();
}
</script>

<template>
  <div class="GalleryExample">
    <DrSection
      class="GalleryExample__panel"
      title="Quick filter"
    >
      <div
        class="DrInputBaseGallery__filter"
        data-dr-focus-surface
      >
        <DrInputBase
          v-model="query"
          :aria="{ ariaLabel: 'Filter files' }"
          placeholder="Filter files"
          autocomplete="off"
        >
          <template #start>
            <DrSearchIcon />
          </template>
        </DrInputBase>
      </div>

      <ul
        v-if="matches.length"
        class="DrInputBaseGallery__files"
      >
        <li
          v-for="file in matches"
          :key="file"
        >
          {{ file }}
        </li>
      </ul>

      <span v-else>No matching files</span>
    </DrSection>

    <DrSection
      class="GalleryExample__panel"
      title="One value, two field layouts"
    >
      <div class="GalleryExample__grid">
        <DrInput
          v-model="folder"
          label="Folder · DrInput"
          :message="message"
          :state="state"
        />

        <DrControl
          bordered
          :message="message"
          :state="state"
        >
          <template #label>Folder · DrControl + DrInputBase</template>

          <template #default="field">
            <DrInputBase
              :id="field.id"
              v-model="folder"
              :disabled="field.disabled"
              :aria="{
                ariaInvalid: field.state === 'error',
                ariaDescribedBy: field.describedBy,
                clearButtonAriaLabel: 'Clear composed folder',
              }"
            />
          </template>
        </DrControl>
      </div>
    </DrSection>

    <DrSection
      class="GalleryExample__panel"
      title="Rename a file"
    >
      <DrControl bordered>
        <template #label>File name</template>

        <template #default="field">
          <DrInputBase
            :id="field.id"
            ref="editor"
            v-model="filename"
            placeholder="Untitled"
            :spell-check="false"
            :aria="{ clearButtonAriaLabel: 'Clear file name' }"
          >
            <template #start>
              <span class="DrInputBaseGallery__folder">
                <DrFolderOpenIcon />
                {{ folder || 'Home' }}/
              </span>
            </template>

            <template #end="{ inputId }">
              <span class="DrInputBaseGallery__extension">.md</span>

              <DrIconButton
                title="Restore original name"
                size="small"
                focus-ring="inside"
                :aria="{ ariaControls: inputId }"
                @pointerdown.prevent
                @click="restoreName"
              >
                <DrRefreshIcon />
              </DrIconButton>
            </template>
          </DrInputBase>
        </template>
      </DrControl>

      <div class="GalleryExample__row">
        <DrButtonBase
          size="small"
          @click="selectName"
        >
          Select name
        </DrButtonBase>

        <DrButtonBase
          size="small"
          @click="focusEnd"
        >
          Move caret to end
        </DrButtonBase>
      </div>
    </DrSection>
  </div>
</template>

<style scoped>
  .DrInputBaseGallery__filter {
    padding-inline-start: var(--dr-space-medium);
    border-radius: var(--dr-border-radius-field);
    background-color: var(--dr-color-background-base);
  }

  .DrInputBaseGallery__files {
    display: flex;
    flex-wrap: wrap;
    gap: var(--dr-space-medium);
    padding: 0;
    margin: 0;
    list-style: none;
    font-family: var(--dr-font-family-mono);
    font-size: var(--dr-font-size-small);
  }

  .DrInputBaseGallery__folder {
    display: inline-flex;
    min-width: 0;
    align-items: center;
    gap: var(--dr-space-small);
    padding-inline-start: var(--dr-space-medium);
    color: var(--dr-color-text-secondary);
  }

  .DrInputBaseGallery__extension {
    color: var(--dr-color-text-secondary);
  }
</style>
