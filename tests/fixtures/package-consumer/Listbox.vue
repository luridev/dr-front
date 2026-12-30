<script setup lang="ts">
import { DrDropdown, DrListbox } from '@protoapps/dr-front';
import type { DrListboxAria, DrListboxEmits, DrListboxExposed, DrListboxMode, DrListboxProps } from '@protoapps/dr-front';
import { ref, shallowRef, useTemplateRef } from 'vue';

defineOptions({ inheritAttrs: false });

const items = [{ id: 1, name: 'Sam', team: { title: 'Review' } }] as const;
const one = shallowRef<typeof items[number] | null>(null);
const many = shallowRef<ReadonlyArray<typeof items[number]>>([]);
const numbers = [0, 1, 2] as const;
const aria: DrListboxAria = { ariaLabel: 'Users' };
const list = useTemplateRef<DrListboxExposed>('list');
const state = ref<DrListboxProps<number, DrListboxMode>>({ mode: 'multiple', items: numbers, modelValue: [1] });

function select(value: DrListboxEmits<typeof items[number]>['update:modelValue'][0]) {
  one.value = value;
  list.value?.focus({ preventScroll: true });
}

function update(value: DrListboxEmits<typeof items[number], 'multiple'>['update:modelValue'][0]) {
  many.value = value;
}
</script>

<template>
  <DrListbox ref="list" v-model="one" :items="items" :aria="aria" @update:model-value="select($event)" />
  <DrListbox :mode="undefined" :model-value="undefined" :items="items" @update:model-value="select($event)" />
  <DrListbox v-bind="state" />
  <DrDropdown popup="listbox">
    <template #trigger="{ dom }">
      <button v-bind="dom" type="button">Users</button>
    </template>
    <template #default="{ connection }">
      <DrListbox
        v-model="many"
        mode="multiple"
        :items="items"
        :max="1"
        :connection="connection"
        :item-key="user => user.id"
        :item-disabled="user => user.name.length === 0"
        :group-by="user => user.id ? user.team : null"
        @update:model-value="update($event)"
      >
        <template #item="{ item, index, active, selected, disabled }">
          {{ item.name.toLowerCase() }} {{ index.toFixed() }} {{ active }} {{ selected }} {{ disabled }}
          <!-- @vue-expect-error -->
          <span :title="item.missing" />
          <!-- @vue-expect-error -->
          <span :title="active.toFixed()" />
        </template>
        <template #group="{ group, count }">
          {{ group.title.toLowerCase() }} {{ count.toFixed() }}
          <!-- @vue-expect-error -->
          <span :title="group.missing" />
        </template>
      </DrListbox>
    </template>
  </DrDropdown>
  <DrListbox :items="[false, 0, '']" :model-value="false" />
  <DrListbox :items="[numbers]" :model-value="numbers" />
  <!-- @vue-expect-error -->
  <DrListbox :items="numbers" :model-value="'wrong'" />
  <!-- @vue-expect-error -->
  <DrListbox :items="numbers" :model-value="3" />
  <!-- @vue-expect-error -->
  <DrListbox :items="numbers" :model-value="null" :max="1" />
  <!-- @vue-expect-error -->
  <DrListbox :items="numbers" :model-value="[0]" />
  <!-- @vue-expect-error -->
  <DrListbox mode="multiple" :items="numbers" :model-value="null" />
  <!-- @vue-expect-error -->
  <DrListbox mode="multiple" :items="numbers" :model-value="0" />
  <!-- @vue-expect-error -->
  <DrListbox mode="multiple" :items="numbers" :model-value="[0]" max="1" />
  <!-- @vue-expect-error -->
  <DrListbox mode="unknown" :items="items" v-model="one" />
  <!-- @vue-expect-error -->
  <DrListbox :items="[null, undefined]" :model-value="undefined" />
  <!-- @vue-expect-error -->
  <DrListbox :items="items" v-model="one" :item-key="user => user.missing" />
  <!-- @vue-expect-error -->
  <DrListbox :items="items" v-model="one" :item-disabled="user => user.id" />
  <!-- @vue-expect-error -->
  <DrListbox :items="items" v-model="one" @update:model-value="update($event)" />
  <!-- @vue-expect-error -->
  <DrListbox mode="multiple" :items="items" v-model="many" @update:model-value="select($event)" />
</template>
