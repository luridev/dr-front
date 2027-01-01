<script setup lang="ts">
import { ref } from 'vue';
import { DrConfigProvider, DrInput, DrInputNumber, DrInputTime, DrSelect, DrTextarea } from '@/index';

defineOptions({ inheritAttrs: false });

const draft = ref<number | null>(null);
const time = Temporal.PlainTime.from('11:45');
const items = ['Blue', 'Green'];
const events = ref<Array<string>>([]);

function handleFocusChange(event: FocusEvent) {
  events.value.push(event.type);
}
</script>

<template>
  <DrConfigProvider locale="en-US">
    <DrInputNumber
      v-model="draft"
      label="Draft"
      @focus="handleFocusChange"
      @blur="handleFocusChange"
    />

    <fieldset disabled>
      <legend>Unavailable</legend>

      <DrInputNumber
        label="Amount"
        :model-value="42"
      />

      <DrInputTime
        label="Time"
        :model-value="time"
      />

      <DrInput
        label="City"
        model-value="London"
        clearable
      />

      <DrTextarea
        label="Notes"
        model-value="Text"
        :rows="2"
      />

      <DrSelect
        label="Color"
        :items="items"
        model-value="Blue"
        clearable
      />
    </fieldset>

    <DrInputNumber
      label="Disabled amount"
      :model-value="42"
      disabled
    />

    <DrInputTime
      label="Disabled time"
      :model-value="time"
      disabled
    />

    <p data-testid="events">{{ events.join(' ') }}</p>
  </DrConfigProvider>
</template>
