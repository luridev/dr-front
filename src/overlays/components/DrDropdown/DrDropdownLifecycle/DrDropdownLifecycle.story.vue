<script setup lang="ts">
import { nextTick, onBeforeMount, ref, useTemplateRef } from 'vue';
import { DrDropdown } from '@/index';
import TestTrigger from '@/overlays/components/DrDropdown/DrDropdownLifecycle/TestTrigger/TestTrigger.story.vue';
import type { DrDropdownExposed } from '@/index';
import type { LifecycleProps } from '@/overlays/components/DrDropdown/DrDropdownLifecycle/types.support';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<LifecycleProps>(), {
  available: true,
  version: 0,
  width: 'content',
});

const api = useTemplateRef<DrDropdownExposed>('dropdown');
const frame = useTemplateRef<HTMLDivElement>('frame');
const editor = useTemplateRef<HTMLInputElement>('editor');
const editing = ref(false);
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

async function rename(close: () => void) {
  close();
  editing.value = true;
  await nextTick();
  editor.value?.focus();
}
</script>

<template>
  <div class="GalleryExample">
    <button
      type="button"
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
        :width="props.width"
        :modal-below="560"
        title="Details"
        @update:open="handleRequest"
      >
        <template #trigger="{ dom }">
          <TestTrigger
            v-if="!props.removed"
            :version="props.version"
            :available="props.available"
            :disabled="props.disabled"
            v-bind="dom"
          />
        </template>

        <template #default="{ close }">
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
