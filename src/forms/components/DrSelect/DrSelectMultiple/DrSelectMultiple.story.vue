<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue';
import { DrConfigProvider, DrDialog, DrDropdown, DrSelect } from '@/index';
import type { Member, MultipleProps } from '@/forms/components/DrSelect/DrSelectMultiple/types.support';

defineOptions({ inheritAttrs: false });

const props = defineProps<MultipleProps>();
const original = Array.from({ length: 64 }, (_, id) => ({ id, label: `User ${id}`, locked: false }));
const items = shallowRef<ReadonlyArray<Member>>(original);
const model = shallowRef<ReadonlyArray<Member>>(original.slice(0, 1));
const ids = computed(() => model.value.map((member) => member.id).join(','));
const updates = ref(0);
const open = ref(false);
const draft = ref('');
let renders = 0;

function renderNumber() {
  renders += 1;

  return renders;
}

function handleUpdate(next: Array<Member>) {
  updates.value += 1;

  if (!props.reject) {
    model.value = next;
  }
}

function showDialog() {
  open.value = true;
}

watch(() => props.operation, (operation) => {
  switch (operation) {
    case undefined:
      break;
    case 'select':
      model.value = original.slice(2, 4);
      break;
    case 'all':
      model.value = original;
      break;
    case 'long':
      items.value = [{ id: 0, label: 'Long name '.repeat(24).trim(), locked: false }, ...original.slice(1)];
      break;
    case 'reverse':
      items.value = items.value.toReversed();
      break;
    case 'remove':
      items.value = items.value.filter((member) => member.id > 0);
      break;
    case 'restore':
      items.value = original;
      break;
    case 'replace':
    case 'lock':
    case 'unlock':
      items.value = items.value.map((member) => ({
        ...member, label: `New ${member.id}`, locked: operation === 'lock' && member.id === 0,
      }));
  }
});
</script>

<template>
  <div class="DrSelectMultiple">
    <template v-if="props.nested">
      <button
        type="button"
        @click="showDialog"
      >Edit</button>

      <DrDialog
        v-model="open"
        title="Editor"
      >
        <DrDropdown title="People">
          <template #trigger="{ dom }">
            <button
              type="button"
              v-bind="dom"
            >Open people</button>
          </template>

          <template #default>
            <input
              v-model="draft"
              aria-label="Draft"
            />

            <DrSelect
              v-model="model"
              mode="multiple"
              :items="items"
              label="Members"
              clearable
            >
              <template #item="{ item }">{{ item.label }}</template>
            </DrSelect>
          </template>
        </DrDropdown>
      </DrDialog>
    </template>

    <DrConfigProvider
      v-else
      language="ru"
    >
      <button type="button">Before</button>

      <DrSelect
        mode="multiple"
        :model-value="model"
        :items="items"
        :item-key="member => member.id"
        :item-disabled="member => member.locked"
        :disabled="props.disabled"
        :max="props.max"
        label="Members"
        message="Choose reviewers"
        clearable
        @update:model-value="handleUpdate"
      >
        <template #item="{ item, index }">
          <span
            :data-render="renderNumber()"
            :data-index="index"
          >{{ item.label }}</span>
        </template>
      </DrSelect>

      <button type="button">After</button>
    </DrConfigProvider>

    <output
      aria-label="Accepted"
      :data-updates="updates"
    >{{ ids }}</output>
  </div>
</template>

<style scoped>
  .DrSelectMultiple {
    width: min(250px, 100%);
    overflow-wrap: anywhere;
  }
</style>
