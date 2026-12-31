<script setup lang="ts">
import { computed, ref, shallowRef, useTemplateRef } from 'vue';
import { DrButton, DrButtonBase, DrCheckbox, DrDropdown, DrGridList, DrInputBase } from '@/index';
import type { GridRecord, LifecycleProps } from '@/collections/components/DrGridList/DrGridListLifecycle/types.support';
import type { DrGridListExposed, DrGridListMode, DrGridListProps } from '@/index';

defineOptions({ inheritAttrs: false });

const props = defineProps<LifecycleProps>();
const api = useTemplateRef<DrGridListExposed>('grid');
const proposals = ref<Array<number | Array<number>>>([]);
const details = ref<Array<number>>([]);
const note = ref('');
const flag = ref(false);
const childValue = ref<number>();
const children = [7, 8];
const original = computed(() => props.items.map((id) => ({ id })));
const records = shallowRef<Array<GridRecord>>();

function refreshRows() {
  const rows = records.value ?? original.value;
  records.value = props.refresh === 'copy' ? [...rows] : rows.map((row) => ({ ...row }));
}

function returnToOwner(opener: HTMLElement | null, gridId: string) {
  if (opener?.isConnected === true && !opener.matches(':disabled')) {
    return opener;
  }

  return document.getElementById(props.popup === 'trigger' ? 'picker' : gridId);
}

function group(item: number) {
  return item === 0 ? null : item % 2;
}

function isDisabled(item: number) {
  return props.disabled?.includes(item) === true;
}

const binding = computed<DrGridListProps<number, DrGridListMode, number>>(() => ({
  items: props.items,
  itemDisabled: isDisabled,
  groupBy: props.grouped ? group : undefined,
  aria: { ariaLabelledBy: 'numbers', ariaDescribedBy: 'hint' },
  ...props.selected == null
    ? { mode: 'single', modelValue: props.value }
    : { mode: 'multiple', modelValue: props.selected, max: props.limit, selectGroups: true },
}));

function handleRequest(value: number | Array<number>) {
  proposals.value.push(value);
}

function handleRecordRequest(row: GridRecord) {
  proposals.value.push(row.id);
}

function showDetails(item: number) {
  details.value.push(item);
}

function focusGrid() {
  api.value?.focus({ preventScroll: true });
}
</script>

<template>
  <div class="GalleryExample">
    <span id="numbers">Numbers</span>

    <span id="hint">Pick a number</span>

    <DrDropdown
      v-if="props.popup != null"
      popup="grid"
      :width="300"
      :combobox="props.popup === 'trigger' ? 'select-only' : undefined"
    >
      <template #trigger="{ dom }">
        <button
          id="picker"
          v-bind="dom"
          type="button"
          aria-label="Pick"
        >Pick</button>
      </template>

      <template #default="{ connection }">
        <DrGridList
          v-bind="binding"
          :connection="connection"
          @update:model-value="handleRequest"
        >
          <template #item="{ item, disabled: locked }">
            <span>Row {{ item }}</span>

            <button
              v-if="props.actions?.includes(item)"
              type="button"
              tabindex="-1"
              :disabled="locked"
              @click="() => showDetails(item)"
            >Details {{ item }}</button>

            <DrDropdown
              v-if="props.popupAction === item"
              title="Row commands"
              :return-focus="opener => returnToOwner(opener, connection.id)"
            >
              <template #trigger="{ native }">
                <DrButtonBase
                  :ref="native.ref"
                  :aria="native.aria"
                  :disabled="locked"
                  @click="native.onClick"
                  @keydown="native.onKeydown"
                >Commands</DrButtonBase>
              </template>

              <template #default="{ close }">
                <DrButtonBase @click="close">Apply</DrButtonBase>
              </template>
            </DrDropdown>
          </template>
        </DrGridList>
      </template>
    </DrDropdown>

    <DrGridList
      v-else-if="props.refresh"
      :items="records ?? original"
      :model-value="original[0]"
      :item-key="row => row.id"
      :item-disabled="row => isDisabled(row.id)"
      :aria="{ ariaLabel: 'Records' }"
      @update:model-value="handleRecordRequest"
    >
      <template #item="{ item, active, disabled: locked }">
        Row {{ item.id }}
        <DrDropdown
          v-if="active"
          title="Row commands"
        >
          <template #trigger="{ dom }">
            <button
              v-bind="dom"
              type="button"
              tabindex="-1"
              :disabled="locked"
            >Commands {{ item.id }}</button>
          </template>

          <template #default>
            <DrButtonBase @click="refreshRows">Refresh</DrButtonBase>
          </template>
        </DrDropdown>
      </template>
    </DrGridList>

    <DrGridList
      v-else
      ref="grid"
      v-bind="binding"
      :class="props.extraClass"
      data-ignored="attribute"
      @update:model-value="handleRequest"
    >
      <template #item="{ item, active, disabled: locked }">
        <span>Row {{ item }}</span>

        <template v-if="props.actions?.includes(item) && (!props.activeOnly || active)">
          <DrButton
            :disabled="locked || props.blocked"
            @click="() => showDetails(item)"
          >Details {{ item }}</DrButton>

          <a
            v-if="item === 1 && !locked"
            href="#hint"
            tabindex="-1"
            @click.stop.prevent="() => showDetails(item)"
          >Visit</a>

          <span v-else-if="item === 1">Visit</span>
        </template>

        <template v-if="props.fields && item === 0">
          <DrInputBase
            v-model="note"
            :disabled="locked"
            :aria="{ ariaLabel: 'Note' }"
          />

          <DrCheckbox
            v-model="flag"
            :disabled="locked"
            label="Star"
          />
        </template>

        <DrGridList
          v-if="props.nested && item === 0 && !locked"
          v-model="childValue"
          :items="children"
          :aria="{ ariaLabel: 'Children' }"
        >
          <template #item="{ item: child, disabled: childDisabled }">
            Child {{ child }}
            <DrButtonBase
              :disabled="childDisabled"
              @click="() => showDetails(child)"
            >Inspect {{ child }}</DrButtonBase>
          </template>
        </DrGridList>
      </template>
    </DrGridList>

    <button
      type="button"
      @click="focusGrid"
    >Focus</button>

    <output aria-label="Proposals">{{ JSON.stringify(proposals) }}</output>

    <output aria-label="Details">{{ JSON.stringify(details) }}</output>
  </div>
</template>
