<script setup lang="ts">
import { DrButton, DrButtonBase, DrDropdown, DrGridList, DrIconButton } from '@protoapps/dr-front';
import type { DrGridListAria, DrGridListEmits, DrGridListExposed, DrGridListMode, DrGridListProps } from '@protoapps/dr-front';
import { ref, shallowRef, useTemplateRef } from 'vue';

defineOptions({ inheritAttrs: false });

const items = [{ id: 1, name: 'Sam', team: { title: 'Review' } }] as const;
const selected = shallowRef<typeof items[number] | undefined>();
const members = shallowRef<ReadonlyArray<typeof items[number]>>([]);
const numbers = [0, 1, 2] as const;
const state = ref<DrGridListProps<number, DrGridListMode>>({ mode: 'multiple', items: numbers, modelValue: [1], selectGroups: true });
const aria: DrGridListAria = { ariaLabel: 'Users' };
const grid = useTemplateRef<DrGridListExposed>('grid');

function choose(value: DrGridListEmits<typeof items[number]>['update:modelValue'][0]) {
  selected.value = value;
  grid.value?.focus({ preventScroll: true });
}

function update(value: DrGridListEmits<typeof items[number], 'multiple'>['update:modelValue'][0]) {
  members.value = value;
}
</script>

<template>
  <DrGridList ref="grid" v-model="selected" :items="items" :aria="aria" @update:model-value="choose($event)" />
  <DrGridList v-bind="state" />
  <DrGridList :items="numbers" :model-value="null" :mode="undefined" />
  <DrGridList :items="[false, 0, '']" :model-value="false" />
  <DrGridList :items="[numbers]" :model-value="numbers" />
  <DrDropdown popup="grid" :return-focus="opener => opener">
    <template #trigger="{ dom }">
      <button v-bind="dom" type="button">Users</button>
    </template>
    <template #default="{ connection }">
      <DrGridList
        v-model="members"
        :items="items"
        mode="multiple"
        select-groups
        :max="2"
        :item-key="user => user.id"
        :item-disabled="user => user.id === 1"
        :group-by="user => user.id ? user.team : null"
        :connection="connection"
        @update:model-value="update($event)"
      >
        <template #group="{ group, count }">
          {{ group.title.toLowerCase() }} {{ count.toFixed() }}
          <!-- @vue-expect-error -->
          <span :title="group.missing" />
        </template>
        <template #item="{ item, index, active, selected: checked, disabled }">
          {{ item.name.toLowerCase() }} {{ index.toFixed() }} {{ active }} {{ checked }} {{ disabled }}
          <DrButtonBase :disabled="disabled" @click.stop="choose(item)">Details</DrButtonBase>
          <DrButton :disabled="disabled">Edit</DrButton>
          <button type="button" tabindex="-1" :disabled="disabled">Pin</button>
          <DrIconButton :title="item.name" :disabled="disabled" />
          <!-- @vue-expect-error -->
          <span :title="item.missing" />
          <!-- @vue-expect-error -->
          <span :title="active.toFixed()" />
        </template>
      </DrGridList>
    </template>
  </DrDropdown>
  <!-- @vue-expect-error -->
  <DrGridList :items="numbers" :model-value="3" />
  <!-- @vue-expect-error -->
  <DrGridList :items="numbers" :model-value="[0]" />
  <!-- @vue-expect-error -->
  <DrGridList :items="numbers" :model-value="null" select-groups />
  <!-- @vue-expect-error -->
  <DrGridList :items="numbers" mode="single" :model-value="1" :max="1" />
  <!-- @vue-expect-error -->
  <DrGridList :items="numbers" mode="multiple" :model-value="1" />
  <!-- @vue-expect-error -->
  <DrGridList :items="numbers" mode="multiple" :model-value="null" />
  <!-- @vue-expect-error -->
  <DrGridList :items="numbers" mode="multiple" :model-value="[1]" max="2" />
  <!-- @vue-expect-error -->
  <DrGridList :items="items" :item-key="user => user.missing" :model-value="null" />
  <!-- @vue-expect-error -->
  <DrGridList :items="items" :item-disabled="user => user.name" :model-value="null" />
  <!-- @vue-expect-error -->
  <DrGridList :items="items" :model-value="null" @update:model-value="update($event)" />
  <!-- @vue-expect-error -->
  <DrGridList :items="items" mode="multiple" :model-value="[]" @update:model-value="choose($event)" />
</template>
