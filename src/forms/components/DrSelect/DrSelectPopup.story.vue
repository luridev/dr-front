<script setup lang="ts">
import { shallowRef } from 'vue';
import DrSelect from '@/forms/components/DrSelect/DrSelect.vue';
import type { SelectPopupProps, SelectPrimitive } from '@/forms/components/DrSelect/types.support';

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<SelectPopupProps>(), { before: true, after: true });
const items = Array.from({ length: 40 }, (_, id) => ({ id, label: `Option ${id + 1}` }));
const initialSelection = items[39];

if (initialSelection === undefined) {
  throw new Error('Missing initial gallery selection.');
}

const selected = shallowRef(initialSelection);
const value = shallowRef<SelectPrimitive>();
</script>

<template>
  <div>
    <button v-if="props.before">Before select</button>

    <div
      data-testid="scroll-frame"
      class="DrSelectPopup__frame"
    >
      <DrSelect
        v-if="props.primitives != null"
        v-model="value"
        :class="props.extraClass"
        :items="props.primitives"
        label="Value"
        placeholder="Choose"
        data-ignored="attribute"
      />

      <DrSelect
        v-else
        v-model="selected"
        label="Choice"
        :items="items"
        :disabled="props.disabled"
      >
        <template #item="{ item }">{{ item.label }}</template>
      </DrSelect>
    </div>

    <button v-if="props.after">After select</button>

    <p data-testid="selection">{{ selected.id }}</p>
  </div>
</template>

<style scoped>
  .DrSelectPopup__frame {
    width: 320px;
  }
</style>
