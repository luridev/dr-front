<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from 'vue';
import { DrChevronDownIcon, DrSearchIcon, DrSettingsIcon } from '@/icons';
import {
  DrButton, DrButtonBase, DrCheckbox, DrControl, DrDialog, DrDropdown, DrIconButton,
  DrInput, DrInputBase, DrListbox, DrSection, DrSelect,
} from '@/index';
import FolderHints from '@/overlays/components/DrDropdown/DrDropdownGallery/FolderHints/FolderHints.story.vue';
import NotebookButton from '@/overlays/components/DrDropdown/DrDropdownGallery/NotebookButton/NotebookButton.story.vue';
import type { DrButtonBaseExposed } from '@/index';

defineOptions({ inheritAttrs: false });

const title = ref('Rain on the footbridge');
const author = ref('Avery Hill');
const byline = ref(true);
const large = ref(false);
const details = ref(false);
const share = useTemplateRef<DrButtonBaseExposed>('share');
const dialog = ref(false);
const notify = ref(true);
const preview = ref(false);
const apply = useTemplateRef<DrButtonBaseExposed>('apply');
const folders = ['Field notes', 'Project ideas', 'Reading list', 'Travel notes'];
const notebook = ref('Field notes');
const destination = ref('Reading list');
const destinationLabel = 'Copy destination';
const destinationLabelId = useId();
const folder = ref('');
const hints = ref(false);
const frame = useTemplateRef<HTMLElement>('frame');
const detailsState = computed(() => details.value ? 'Editing' : 'Saved');
const previewClass = computed(() => ({ DrDropdownGallery__preview_large: large.value }));

function showDetails() {
  details.value = true;
}

function showDialog() {
  dialog.value = true;
}

function closeDialog() {
  dialog.value = false;
}

function returnToShare() {
  return share.value?.element ?? null;
}

function showPreview() {
  preview.value = true;
}

function returnFromPreview(opener: HTMLElement | null) {
  return notify.value ? opener : apply.value?.element ?? null;
}

function handleInput(event: InputEvent) {
  if (!event.isComposing) {
    hints.value = true;
  }
}
</script>

<template>
  <div class="GalleryExample DrDropdownGallery">
    <DrSection
      title="Note preview"
      class="GalleryExample__panel"
    >
      <template #actions>
        <DrDropdown
          title="Reading preferences"
          placement="bottom-end"
          :width="268"
          :modal-below="560"
        >
          <template #trigger="{ native }">
            <DrIconButton
              :ref="native.ref"
              title="Reading preferences"
              size="medium"
              :aria="native.aria"
              @click="native.onClick"
              @keydown="native.onKeydown"
            >
              <DrSettingsIcon />
            </DrIconButton>
          </template>

          <template #default="{ close, modal }">
            <div class="DrDropdownGallery__body">
              <strong v-if="!modal">Reading preferences</strong>

              <DrCheckbox
                v-model="large"
                label="Larger text"
              />

              <DrCheckbox
                v-model="byline"
                label="Show author"
              />

              <DrButtonBase
                size="small"
                @click="close"
              >Done</DrButtonBase>
            </div>
          </template>
        </DrDropdown>
      </template>

      <article
        class="DrDropdownGallery__preview"
        :class="previewClass"
      >
        <strong>{{ title }}</strong>

        <span
          v-if="byline"
          class="DrDropdownGallery__caption"
        >{{ author }}</span>

        <p>The river was high enough to cover the last two steps. We walked home along the ridge.</p>
      </article>
    </DrSection>

    <div class="GalleryExample__grid">
      <DrSection
        title="Controlled panel"
        class="GalleryExample__panel"
      >
        <div class="GalleryExample__row">
          <DrDropdown
            v-model:open="details"
            title="Edit note"
            :width="320"
          >
            <template #trigger="{ native }">
              <DrButtonBase
                :ref="native.ref"
                :aria="native.aria"
                @click="native.onClick"
                @keydown="native.onKeydown"
              >
                Edit note
                <DrChevronDownIcon :size="16" />
              </DrButtonBase>
            </template>

            <template #default="{ close }">
              <div class="DrDropdownGallery__body">
                <DrInput
                  v-model="title"
                  label="Note title"
                />

                <DrInput
                  v-model="author"
                  label="Author"
                />

                <DrSelect
                  v-model="notebook"
                  :items="folders"
                  label="Notebook"
                />

                <DrButton @click="close">Save</DrButton>
              </div>
            </template>
          </DrDropdown>

          <span class="DrDropdownGallery__caption">{{ detailsState }}</span>
        </div>

        <DrButtonBase
          size="small"
          variant="ghost"
          @click="showDetails"
        >Open from outside</DrButtonBase>
      </DrSection>

      <DrSection
        title="Custom trigger"
        class="GalleryExample__panel"
      >
        <div class="GalleryExample__row">
          <DrDropdown
            :modal-below="560"
            placement="top-start"
          >
            <template #trigger="{ native }">
              <NotebookButton
                :ref="native.ref"
                :aria="native.aria"
                @click="native.onClick"
                @keydown="native.onKeydown"
              >{{ notebook }}</NotebookButton>
            </template>

            <template #default="{ close }">
              <div class="DrDropdownGallery__body">
                <strong>{{ notebook }}</strong>

                <span>24 notes · 3 contributors</span>

                <DrCheckbox
                  v-model="notify"
                  label="Notify me of edits"
                />

                <DrButtonBase
                  size="small"
                  @click="close"
                >Done</DrButtonBase>
              </div>
            </template>
          </DrDropdown>
        </div>

        <span class="DrDropdownGallery__caption">The notebook button also names the panel.</span>
      </DrSection>

      <DrSection
        title="Inside a dialog"
        class="GalleryExample__panel"
      >
        <DrButtonBase
          ref="share"
          variant="outline"
          @click="showDialog"
        >Share note</DrButtonBase>

        <span class="DrDropdownGallery__caption">
          Open Sharing options and preview a notification. Turn off notifications in the preview,
          then press Escape to return to Apply.
        </span>

        <DrDialog
          v-model="dialog"
          title="Share note"
          :return-focus="returnToShare"
        >
          <div class="DrDropdownGallery__body">
            <strong>{{ title }}</strong>

            <DrDropdown
              title="Sharing options"
              :modal-below="560"
            >
              <template #trigger="{ native }">
                <DrButtonBase
                  :ref="native.ref"
                  :aria="native.aria"
                  @click="native.onClick"
                  @keydown="native.onKeydown"
                >Sharing options</DrButtonBase>
              </template>

              <template #default="{ close }">
                <div class="DrDropdownGallery__body">
                  <DrCheckbox
                    v-model="notify"
                    label="Notify me of edits"
                  />

                  <DrButtonBase
                    size="small"
                    variant="outline"
                    :disabled="!notify"
                    @click="showPreview"
                  >Preview notification</DrButtonBase>

                  <DrButtonBase
                    ref="apply"
                    size="small"
                    @click="close"
                  >Apply</DrButtonBase>

                  <DrDialog
                    v-model="preview"
                    title="Notification preview"
                    :description="`${author} edited “${title}”.`"
                    :return-focus="returnFromPreview"
                  >
                    <div class="DrDropdownGallery__body">
                      <DrCheckbox
                        v-model="notify"
                        label="Notify me of edits"
                      />
                    </div>
                  </DrDialog>
                </div>
              </template>
            </DrDropdown>

            <DrButtonBase
              variant="outline"
              @click="closeDialog"
            >Close preview</DrButtonBase>
          </div>
        </DrDialog>
      </DrSection>
    </div>

    <DrSection
      title="Select-only trigger"
      class="GalleryExample__panel"
    >
      <div class="GalleryExample__row">
        <span :id="destinationLabelId">{{ destinationLabel }}</span>

        <DrDropdown
          popup="listbox"
          combobox="select-only"
          :title="destinationLabel"
          :modal-below="560"
        >
          <template #trigger="{ native }">
            <DrButtonBase
              v-bind="native"
              :aria="{ ...native.aria, ariaLabelledBy: destinationLabelId }"
            >
              {{ destination }}
              <DrChevronDownIcon :size="16" />
            </DrButtonBase>
          </template>

          <template #default="{ connection }">
            <DrListbox
              v-model="destination"
              :items="folders"
              :connection="connection"
              :aria="{ ariaLabel: destinationLabel }"
            />
          </template>
        </DrDropdown>
      </div>
    </DrSection>

    <DrSection
      title="Editable trigger"
      class="GalleryExample__panel"
    >
      <DrDropdown
        v-model:open="hints"
        popup="listbox"
        combobox="editable"
        width="anchor"
        :anchor="frame"
      >
        <template #trigger="{ native }">
          <DrControl
            message="Type or use the arrow keys to browse. Enter accepts a suggestion."
            bordered
          >
            <template #label>Find a notebook</template>

            <template #default="field">
              <div
                ref="frame"
                class="DrDropdownGallery__frame"
              >
                <DrInputBase
                  :id="field.id"
                  :ref="native.ref"
                  v-model="folder"
                  placeholder="Search notebooks"
                  autocomplete="off"
                  :aria="{ ...native.aria, ariaDescribedBy: field.describedBy }"
                  @input="handleInput"
                  @click="native.onClick"
                  @keydown="native.onKeydown"
                  @compositionstart="native.onCompositionstart"
                  @compositionend="native.onCompositionend"
                >
                  <template #start>
                    <DrSearchIcon :size="18" />
                  </template>
                </DrInputBase>
              </div>
            </template>
          </DrControl>
        </template>

        <template #default="{ connection }">
          <FolderHints
            v-model="folder"
            :connection="connection"
            :folders="folders"
          />
        </template>
      </DrDropdown>
    </DrSection>

    <span class="DrDropdownGallery__caption">
      On narrow screens, try changing the notebook in Edit note. The picker opens in a dialog above the form.
    </span>
  </div>
</template>

<style scoped>
  .DrDropdownGallery__body {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--dr-space-medium);
    padding: var(--dr-space-medium);
  }

  .DrDropdownGallery__preview {
    display: grid;
    gap: var(--dr-space-small);
    max-width: 46rem;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }

  .DrDropdownGallery__preview strong {
    font-size: 1.35em;
  }

  .DrDropdownGallery__preview p {
    margin: 0;
  }

  .DrDropdownGallery__preview_large {
    font-size: var(--dr-font-size-large);
  }

  .DrDropdownGallery__caption {
    color: var(--dr-color-text-secondary);
    font-size: var(--dr-font-size-small);
    line-height: 1.5;
  }

  .DrDropdownGallery__frame {
    display: flex;
    flex: 1;
    align-self: stretch;
    min-width: 0;
    padding-inline-start: var(--dr-space-medium);
  }
</style>
