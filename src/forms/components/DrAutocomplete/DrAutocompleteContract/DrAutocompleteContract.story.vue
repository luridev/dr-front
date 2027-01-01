<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue';
import { places } from '@/forms/components/DrAutocomplete/DrAutocompleteContract/config.support';
import { DrSearchIcon } from '@/icons';
import { DrAutocomplete, DrDialog, DrDropdown } from '@/index';
import type { ContractProps, Place } from '@/forms/components/DrAutocomplete/DrAutocompleteContract/types.support';
import type { DrAutocompleteExposed } from '@/index';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ContractProps>(), {
  items: () => places,
  clearable: true,
  value: '',
});

const editor = useTemplateRef<DrAutocompleteExposed>('editor');
const after = useTemplateRef<HTMLButtonElement>('after');
const text = ref('');
const attempts = ref<Array<string>>([]);
const submitted = ref(0);
const limit = ref<number>();
const blurred = ref('');
const dialog = ref(false);
const trimmed = ref('');
const nested = ref('');
const cities = ['Oslo', 'Paris', 'New York'];

watch(() => props.value, (value) => {
  text.value = value;
}, { immediate: true });

function focusCity() {
  editor.value?.focus({ preventScroll: true });
}

function handleSubmit() {
  submitted.value += 1;
}

function handleLimit(value: number) {
  limit.value = value;
}

function openDialog() {
  dialog.value = true;
}

function search(item: Place, query: string) {
  return props.external || item.code === query || item.name.toLowerCase().includes(query.toLowerCase());
}

function respond(value: string) {
  attempts.value.push(value);

  if (props.response !== 'reject') {
    text.value = props.response === 'upper' ? value.toUpperCase() : value;
  }

  if (props.response === 'advance') {
    after.value?.focus();
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (props.cancelKeys) {
    event.preventDefault();
  }
}

function handleBlur(event: FocusEvent) {
  if (event.target instanceof HTMLInputElement) {
    blurred.value = event.target.value;
  }
}
</script>

<template>
  <div>
    <form @submit.prevent="handleSubmit">
      <button
        type="button"
        @click="focusCity"
      >Focus city</button>

      <span id="hint">Start typing</span>

      <DrAutocomplete
        ref="editor"
        class="CustomField"
        label="City"
        state="error"
        message="Check the city"
        placeholder="City or code"
        :aria="{ ariaDescribedBy: 'hint', clearButtonAriaLabel: 'Reset city' }"
        :clearable="props.clearable"
        :disabled="props.disabled"
        :readonly="props.readonly"
        :max-length="props.maxLength"
        :items="props.items"
        :item-key="item => item.code"
        :item-text="item => item.name"
        :item-disabled="item => item.locked === true"
        :search="search"
        :model-value="text"
        @update:model-value="respond"
        @limit-exceeded="handleLimit"
        @keydown="handleKeydown"
        @blur="handleBlur"
      >
        <template #label>Arrival city</template>

        <template #start>
          <DrSearchIcon />
        </template>

        <template #end="{ inputId }">
          <button
            type="button"
            :data-field="inputId"
          >Local</button>
        </template>

        <template #item="{ item, index, active }">
          <span
            :data-position="index"
            :data-active="active"
          >{{ item.name }} · {{ item.code }}</span>
        </template>
      </DrAutocomplete>

      <button
        ref="after"
        type="submit"
      >Save</button>
    </form>

    <div data-testid="value">{{ text }}</div>

    <div data-testid="changes">{{ JSON.stringify(attempts) }}</div>

    <div data-testid="submitted">{{ submitted }}</div>

    <div data-testid="blurred">{{ blurred }}</div>

    <div data-testid="limit">{{ limit }}</div>

    <DrAutocomplete
      v-model.trim="trimmed"
      label="Trimmed"
      :items="cities"
      :item-text="String"
    />

    <div data-testid="trimmed">{{ trimmed }}</div>

    <button
      type="button"
      @click="openDialog"
    >Edit trip</button>

    <DrDialog
      v-model="dialog"
      title="Edit trip"
    >
      <DrAutocomplete
        v-model="nested"
        label="Hotel"
        :items="cities"
        :item-text="String"
      />
    </DrDialog>

    <DrDropdown title="Travel options">
      <template #trigger="{ dom }">
        <button
          :ref="dom.ref"
          type="button"
          @click="dom.onClick"
          @keydown="dom.onKeydown"
        >Travel options</button>
      </template>

      <DrAutocomplete
        v-model="nested"
        label="Station"
        :items="cities"
        :item-text="String"
      />
    </DrDropdown>
  </div>
</template>
