<script setup lang="ts">
import { DrSelect } from '@protoapps/dr-front';
import { ref, shallowRef, useTemplateRef } from 'vue';

defineOptions({ inheritAttrs: false });

const cities = [{ id: 1, name: 'Rome' }, { id: 2, name: 'Paris' }] as const;
const city = shallowRef<typeof cities[number]>();
const value = ref<number>();
const flag = ref(false);
const text = ref<string>();
const select = useTemplateRef('select');

function choose(item: typeof cities[number] | undefined) {
  city.value = item;
  select.value?.focus({ preventScroll: true });
}

const members = [{ id: 1, name: 'Kris', locked: true }, { id: 2, name: 'Alex', locked: false }];
const member = shallowRef<typeof members[number]>();
const team = shallowRef<ReadonlyArray<typeof members[number]>>([]);
const dates = ref<number[]>([]);
const pair = shallowRef<ReadonlyArray<number>>([1, 2]);
const nullable = shallowRef<string | null>(null);

function accept(items: Array<typeof members[number]>) {
  team.value = items;
}
</script>

<template>
  <DrSelect ref="select" v-model="city" :items="cities" @update:model-value="choose($event)">
    <template #label>City</template>
    <template #item="{ item, index, active, selected }">
      {{ item?.name.toUpperCase() }} {{ index.toFixed() }} {{ active }} {{ selected }}
      <!-- @vue-expect-error -->
      <span :title="item?.unknown" />
      <!-- @vue-expect-error -->
      <span :title="selected.toFixed()" />
    </template>
  </DrSelect>
  <DrSelect v-model="value" :items="[0, 1]" />
  <DrSelect v-model="flag" :items="[true, false]" />
  <DrSelect v-model="text" :items="[]" empty-text="No options">
    <template #item="{ item }">{{ item?.toUpperCase() }}</template>
  </DrSelect>
  <!-- @vue-expect-error -->
  <DrSelect :items="cities" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="value" :items="cities" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="text" :items="[]" mode="multiple" />
  <DrSelect
    v-model="team"
    mode="multiple"
    :items="members"
    :item-key="row => row.id"
    :item-disabled="row => row.locked"
    :max="2"
    clearable
    @update:model-value="accept($event)"
  >
    <template #value="{ items }">
      {{ items[0]?.name }} {{ items.length }}
      <!-- @vue-expect-error -->
      <span :title="items[0]?.invalid" />
      <!-- @vue-expect-error -->
      <span :title="items.pop()" />
    </template>
    <template #item="{ item, disabled, active }">{{ item.name }} {{ disabled }} {{ active }}</template>
  </DrSelect>
  <DrSelect
    v-model="member"
    mode="single"
    :items="members"
    :item-key="row => row.id"
    :item-disabled="row => row.locked"
    clearable
  >
    <template #value="{ item }">{{ item.name }}</template>
  </DrSelect>
  <DrSelect v-model="dates" :items="[0, 1]" mode="multiple" :max="0" />
  <DrSelect v-model="nullable" :items="[null, 'A']" />
  <DrSelect v-model="pair" :items="[[1, 2], [3, 4]]" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="team" :items="members" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="member" :items="members" mode="multiple" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="dates" :items="members" mode="multiple" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="team" :items="members" mode="multiple" max="1" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="member" :items="members" :max="1" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="member" :items="members" mode="other" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="member" :items="members" :item-key="item => item.missing" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="member" :items="members" :item-disabled="item => item.name" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="member" :items="members" @update:model-value="accept($event)" />
  <!-- @vue-expect-error -->
  <DrSelect v-model="team" mode="multiple" :items="members" @update:model-value="choose($event)" />
  <DrSelect v-model="member" :items="members">
    <!-- @vue-expect-error -->
    <template #value="{ items }">{{ items }}</template>
  </DrSelect>
  <DrSelect v-model="team" :items="members" mode="multiple">
    <!-- @vue-expect-error -->
    <template #value="{ item }">{{ item }}</template>
  </DrSelect>
</template>
