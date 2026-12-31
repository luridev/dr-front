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
</template>
