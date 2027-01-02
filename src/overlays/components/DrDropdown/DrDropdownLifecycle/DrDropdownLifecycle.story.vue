<script setup lang="ts">
import { nextTick, onBeforeMount, ref, useTemplateRef } from 'vue';
import { DrButtonBase, DrDropdown, DrListbox } from '@/index';
import NotebookButton from '@/overlays/components/DrDropdown/DrDropdownGallery/NotebookButton/NotebookButton.story.vue';
import TestTrigger from '@/overlays/components/DrDropdown/DrDropdownLifecycle/TestTrigger/TestTrigger.story.vue';
import type { DrDropdownExposed } from '@/index';
import type { LifecycleProps } from '@/overlays/components/DrDropdown/DrDropdownLifecycle/types.support';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<LifecycleProps>(), {
  ready: true,
  available: true,
  version: 0,
  width: 'content',
});

const api = useTemplateRef<DrDropdownExposed>('dropdown');
const frame = useTemplateRef<HTMLDivElement>('frame');
const editor = useTemplateRef<HTMLInputElement>('editor');
const fallback = useTemplateRef<HTMLButtonElement>('fallback');
const returns = ref<Array<boolean>>([]);
const restoredBeforeTick = ref(false);
const options = ['One', 'Two'];
const editing = ref(false);
const locked = ref(false);
const open = ref(false);
const requests = ref(0);

onBeforeMount(() => {
  open.value = props.initiallyOpen;
});

function handleRequest(value: boolean) {
  requests.value += 1;

  if (!props.reject) {
    open.value = value;
  }
}

function returnFocus(opener: HTMLElement | null) {
  returns.value.push(opener?.isConnected === true);

  if (props.restore === 'none') {
    return null;
  }

  if (props.restore === 'editor') {
    return editor.value;
  }

  return props.restore === 'opener' ? opener : fallback.value;
}

function focusAndShow() {
  api.value?.focus({ preventScroll: true });
  api.value?.show();
}

function cycle() {
  api.value?.show();
  api.value?.close();
}

function reopen() {
  api.value?.close();
  api.value?.show();
}

function toggle() {
  open.value = !open.value;
}

function lockAndRename() {
  locked.value = true;

  return rename();
}

async function rename(close?: () => void) {
  close?.();
  editing.value = true;
  await nextTick();
  restoredBeforeTick.value = document.activeElement === editor.value;
  editor.value?.focus();
}
</script>

<template>
  <div class="GalleryExample">
    <button
      ref="fallback"
      type="button"
      :disabled="props.restore === 'unavailable'"
      @click="focusAndShow"
    >Show</button>

    <div
      ref="frame"
      data-testid="anchor"
      :dir="props.rtl ? 'rtl' : 'ltr'"
    >
      <DrDropdown
        ref="dropdown"
        :open="props.local ? undefined : open"
        :disabled="props.blocked"
        :anchor="frame"
        :popup="props.combobox == null ? 'dialog' : 'listbox'"
        :combobox="props.combobox"
        :return-focus="props.restore == null ? undefined : returnFocus"
        :width="props.width"
        :modal-below="560"
        title="Details"
        @update:open="handleRequest"
      >
        <template #trigger="{ dom, native }">
          <fieldset
            v-if="props.combobox != null && !props.removed"
            :disabled="props.fieldsetDisabled"
          >
            <input
              v-if="props.combobox === 'editable'"
              v-bind="dom"
              :disabled="props.disabled"
              aria-label="Search"
            />

            <DrButtonBase
              v-else-if="props.selectTrigger === 'base'"
              v-bind="native"
              :aria="{ ...native.aria, ariaLabel: 'Search' }"
            >Search</DrButtonBase>

            <NotebookButton
              v-else-if="props.selectTrigger === 'custom'"
              v-bind="native"
            >Search</NotebookButton>

            <button
              v-else
              :key="props.version"
              v-bind="dom"
              type="button"
              aria-label="Search"
              :disabled="props.disabled"
            >Search</button>
          </fieldset>

          <TestTrigger
            v-else-if="!props.removed"
            :version="props.version"
            :available="props.available"
            :disabled="props.disabled || locked"
            v-bind="dom"
          />
        </template>

        <template
          v-if="props.ready"
          #default="{ close, connection }"
        >
          <DrListbox
            v-if="props.combobox != null"
            :items="props.items ?? options"
            :model-value="null"
            :connection="connection"
            :aria="{ ariaLabel: 'Results' }"
          />

          <template v-else>
            <input
              aria-label="Description"
              data-dr-dialog-initial-focus
            />

            <DrDropdown
              title="Child"
              :modal-below="props.commands ? 1200 : undefined"
            >
              <template #trigger="{ dom }">
                <button
                  type="button"
                  v-bind="dom"
                >More</button>
              </template>

              <template #default="{ close: closeChild }">
                <button
                  type="button"
                  @click="closeChild"
                >Done</button>

                <button
                  v-if="props.commands"
                  type="button"
                  @click="() => rename(close)"
                >Rename</button>
              </template>
            </DrDropdown>

            <template v-if="props.commands">
              <button
                type="button"
                @click="() => rename(close)"
              >Rename</button>

              <button
                type="button"
                @click="reopen"
              >Reopen</button>

              <button
                type="button"
                @click="lockAndRename"
              >Lock trigger</button>
            </template>

            <div
              v-if="props.tall"
              class="DrDropdownLifecycle__spacer"
            ></div>

            <button
              type="button"
              @click="close"
            >Finish</button>
          </template>
        </template>
      </DrDropdown>
    </div>

    <button
      type="button"
      @click="cycle"
    >Cycle</button>

    <button
      type="button"
      @click="toggle"
    >External</button>

    <span data-testid="model">{{ open }}</span>

    <span data-testid="requests">{{ requests }}</span>

    <span data-testid="returns">{{ JSON.stringify(returns) }}</span>

    <span data-testid="restored">{{ restoredBeforeTick }}</span>

    <input
      v-if="editing"
      ref="editor"
      aria-label="Note name"
    />
  </div>
</template>

<style scoped>
  .DrDropdownLifecycle__spacer {
    min-height: 1200px;
  }
</style>
