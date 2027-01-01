<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import { DrCloseIcon, DrPinFilledIcon, DrPinIcon, DrPlusIcon, DrSaveIcon, DrSettingsIcon } from '@/icons';
import { DrButtonBase, DrDialog, DrDivider, DrDropdown, DrIconButton, DrMenu, DrMenuItem, DrSection } from '@/index';
import type { DrButtonBaseExposed, DrDropdownExposed } from '@/index';

defineOptions({ inheritAttrs: false });

const actions = useTemplateRef<DrDropdownExposed>('actions');
const restore = useTemplateRef<DrButtonBaseExposed>('restore');
const pinned = ref(false);
const saved = ref(true);
const confirming = ref(false);
const deleted = ref(false);
const copies = ref(0);
const expanded = ref(false);
const recent = ref('No view open');

function togglePin() {
  pinned.value = !pinned.value;
  saved.value = false;
}

function duplicate() {
  copies.value += 1;
}

function save() {
  saved.value = true;
}

function confirmDelete() {
  confirming.value = true;
}

function cancelDelete() {
  confirming.value = false;
}

function deleteNote() {
  confirming.value = false;
  deleted.value = true;
}

async function restoreNote() {
  deleted.value = false;
  await nextTick();
  actions.value?.focus();
}

function returnToNote(opener: HTMLElement | null) {
  return restore.value?.element ?? opener;
}

const commands = computed(() => [
  { id: 'pin', title: pinned.value ? 'Unpin note' : 'Pin note', icon: pinned.value ? DrPinFilledIcon : DrPinIcon, execute: togglePin },
  { id: 'duplicate', title: 'Duplicate', icon: DrPlusIcon, execute: duplicate },
  { id: 'save', title: 'Save changes', icon: DrSaveIcon, disabled: saved.value, execute: save },
  { id: 'delete', title: 'Delete note…', icon: DrCloseIcon, startsGroup: true, execute: confirmDelete },
]);

const views = computed(() => [
  'All notes',
  'Pinned',
  ...(expanded.value ? ['Shared with me', 'Archive'] : []),
  null,
  'toggle',
]);

const toggleTitle = computed(() => expanded.value ? 'Fewer views' : 'More views');

function openView(view: string) {
  if (view === 'toggle') {
    expanded.value = !expanded.value;
  } else {
    recent.value = view;
  }
}
</script>

<template>
  <div class="GalleryExample__grid DrMenuGallery">
    <DrSection
      title="Project notes"
      class="GalleryExample__panel"
    >
      <template #actions>
        <DrDropdown
          v-if="!deleted"
          ref="actions"
          popup="menu"
          placement="bottom-end"
        >
          <template #trigger="{ native }">
            <DrIconButton
              :ref="native.ref"
              title="Note actions"
              size="medium"
              :aria="native.aria"
              @click="native.onClick"
              @keydown="native.onKeydown"
            >
              <DrSettingsIcon :size="20" />
            </DrIconButton>
          </template>

          <template #default="{ connection }">
            <DrMenu
              :items="commands"
              :item-key="command => command.id"
              :item-disabled="command => command.disabled === true"
              :connection="connection"
              :aria="{ ariaLabel: 'Note actions' }"
            >
              <template #item="{ item }">
                <DrDivider v-if="item.startsGroup" />

                <DrMenuItem
                  :class="{ DrMenuGallery__danger: item.id === 'delete' }"
                  @invoke="item.execute"
                >
                  <component :is="item.icon" />

                  <span>{{ item.title }}</span>
                </DrMenuItem>
              </template>
            </DrMenu>
          </template>
        </DrDropdown>
      </template>

      <template v-if="!deleted">
        <div class="GalleryExample__row">
          <DrPinFilledIcon v-if="pinned" />

          <strong>Field recording checklist</strong>
        </div>

        <p class="DrMenuGallery__text">Pack a spare battery, a windscreen and two empty memory cards.</p>

        <DrDivider />

        <p class="GalleryExample__output">{{ saved ? 'Saved' : 'Unsaved changes' }} · Copies {{ copies }}</p>

        <p class="DrMenuGallery__hint">Pin the note to enable Save changes. Open the menu with ↑ to start on Delete.</p>
      </template>

      <template v-else>
        <p class="DrMenuGallery__text">Note deleted.</p>

        <DrButtonBase
          ref="restore"
          variant="outline"
          @click="restoreNote"
        >Restore note</DrButtonBase>
      </template>
    </DrSection>

    <DrSection
      title="Notebook views"
      class="GalleryExample__panel"
    >
      <p class="DrMenuGallery__hint">Use the arrow keys or type a view name. More views adds two commands.</p>

      <DrMenu
        :items="views"
        class="DrMenuGallery__views"
        :aria="{ ariaLabel: 'Notebook views' }"
      >
        <template #item="{ item }">
          <DrDivider v-if="item == null" />

          <DrMenuItem
            v-else
            @invoke="() => openView(item)"
          >{{ item === 'toggle' ? toggleTitle : item }}</DrMenuItem>
        </template>
      </DrMenu>

      <p class="GalleryExample__output">{{ recent }}</p>
    </DrSection>

    <DrDialog
      v-model="confirming"
      title="Delete note?"
      description="Move “Field recording checklist” to the trash?"
      :return-focus="returnToNote"
    >
      <template #footer>
        <DrButtonBase
          variant="outline"
          @click="cancelDelete"
        >Cancel</DrButtonBase>

        <DrButtonBase
          state="danger"
          @click="deleteNote"
        >Delete</DrButtonBase>
      </template>
    </DrDialog>
  </div>
</template>

<style scoped>
  .DrMenuGallery__views {
    border: 1px solid var(--dr-color-border-primary);
  }

  .DrMenuGallery__text,
  .DrMenuGallery__hint {
    margin: 0;
    line-height: 1.5;
  }

  .DrMenuGallery__hint {
    color: var(--dr-color-text-secondary);
    font-size: var(--dr-font-size-small);
  }

  .DrMenuGallery__danger {
    color: var(--dr-color-text-danger);
  }
</style>
