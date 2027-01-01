<script setup lang="ts">
import { computed, ref } from 'vue';
import DrSelect from '@/forms/components/DrSelect/DrSelect.vue';
import type { SelectClearProps } from '@/forms/components/DrSelect/types.support';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SelectClearProps>(), { clearable: true });
const selected = { id: 1, locked: false };
const items = computed(() => [{ ...selected, locked: props.locked }]);
const single = computed(() => props.empty ? undefined : selected);
const multiple = computed(() => props.empty ? [] : [selected]);
const updates = ref(0);

function handleUpdate() {
  updates.value += 1;
}
</script>

<template>
  <div>
    <DrSelect
      label="Single"
      :model-value="single"
      :items="items"
      :item-key="row => row.id"
      :item-disabled="row => row.locked"
      :clearable="props.clearable"
      :disabled="props.disabled"
      @update:model-value="handleUpdate"
    />

    <DrSelect
      label="Multiple"
      mode="multiple"
      :model-value="multiple"
      :items="items"
      :item-key="row => row.id"
      :item-disabled="row => row.locked"
      :clearable="props.clearable"
      :disabled="props.disabled"
      @update:model-value="handleUpdate"
    />

    <button type="button">After</button>

    <p data-testid="updates">{{ updates }}</p>
  </div>
</template>
