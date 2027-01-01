<script setup lang="ts">
import { DrAutocomplete, type DrAutocompleteExposed, type DrAutocompleteProps } from '@protoapps/dr-front';
import { ref, useTemplateRef } from 'vue';

defineOptions({ inheritAttrs: false });

const input = useTemplateRef<DrAutocompleteExposed>('input');
const cities = [{ id: 1, name: 'Berlin', locked: true }, { id: 2, name: 'Rome', locked: false }] as const;
const value = ref('');
const number = ref(0);
const format: DrAutocompleteProps<typeof cities[number]>['itemText'] = city => city.name;

function accept(text: string) {
  value.value = text;
  input.value?.focus({ preventScroll: true });
}
</script>

<template>
  <DrAutocomplete
    ref="input"
    v-model.trim="value"
    :items="cities"
    :item-text="format"
    :item-key="city => city.id"
    :item-disabled="city => city.locked"
    :search="(city, query) => city.name.startsWith(query)"
    @update:model-value="accept($event)"
  >
    <template #label>Destination</template>
    <template #start="{ inputId }">{{ inputId.toUpperCase() }}</template>
    <template #item="{ item, index, active, disabled }">
      {{ item.name.toUpperCase() }} {{ index.toFixed() }} {{ active }} {{ disabled }}
      <!-- @vue-expect-error -->
      <span :title="item.country" />
      <!-- @vue-expect-error -->
      <span :title="active.toFixed()" />
    </template>
  </DrAutocomplete>
  <DrAutocomplete v-model="value" :items="[]" :item-text="String" />
  <DrAutocomplete v-model="value" :items="[null, undefined, 0, '']" :item-text="item => String(item)" />
  <!-- @vue-expect-error -->
  <DrAutocomplete v-model="number" :items="[1]" :item-text="String" />
  <!-- @vue-expect-error -->
  <DrAutocomplete v-model="value" :items="cities" />
  <!-- @vue-expect-error -->
  <DrAutocomplete v-model="value" :items="cities" :item-text="city => city.id" />
  <!-- @vue-expect-error -->
  <DrAutocomplete v-model="value" :items="cities" :item-text="format" :search="(city, query) => city.country === query" />
  <!-- @vue-expect-error -->
  <DrAutocomplete v-model="value" :items="cities" :item-text="format" :aria="{ ariaExpanded: true }" />
</template>
