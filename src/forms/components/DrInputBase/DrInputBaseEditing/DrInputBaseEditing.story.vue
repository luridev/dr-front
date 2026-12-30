<script setup lang="ts">
import { computed, ref } from 'vue';
import { DrInput, DrInputBase } from '@/index';

defineOptions({ inheritAttrs: false });

const city = ref('');

const trimmed = computed({
  get: () => city.value,
  set: (value: string) => {
    city.value = value.trim();
  },
});

function handleUpdate(value: string) {
  if (!/\d/u.test(value)) {
    city.value = value.trim();
  }
}

function reset() {
  city.value = 'Paris';
}
</script>

<template>
  <DrInput
    v-model="city"
    label="Model"
  />

  <DrInputBase
    v-model="city"
    :aria="{ ariaLabel: 'Plain' }"
  />

  <DrInput
    v-model.trim="city"
    label="Field"
  />

  <DrInputBase
    v-model.trim="city"
    :aria="{ ariaLabel: 'Base' }"
  />

  <DrInput
    v-model="trimmed"
    label="Computed"
  />

  <DrInputBase
    :model-value="city"
    :aria="{ ariaLabel: 'Filtered' }"
    @update:model-value="handleUpdate"
  />

  <button
    type="button"
    @pointerdown.prevent
    @click="reset"
  >
    Reset
  </button>
</template>
