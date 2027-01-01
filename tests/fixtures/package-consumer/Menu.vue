<script setup lang="ts">
import { DrDivider, DrDropdown, DrIconButton, DrMenu, DrMenuItem, type DrMenuProps } from '@protoapps/dr-front';
import { DrSettingsIcon } from '@protoapps/dr-front/icons';

defineOptions({ inheritAttrs: false });

const actions = [{ title: 'Copy', index: 1, execute() {} }, { title: 'Save', index: 2, execute() {} }] as const;
const actionKey: DrMenuProps<typeof actions[number]>['itemKey'] = action => action.index;
</script>

<template>
  <DrDropdown popup="menu">
    <template #trigger="{ native }">
      <DrIconButton v-bind="native" title="Actions">
        <DrSettingsIcon />
      </DrIconButton>
    </template>
    <template #default="{ connection }">
      <DrMenu
        :items="actions"
        :connection="connection"
        :item-key="actionKey"
        :item-disabled="item => item.title === 'Save'"
      >
        <template #item="{ item, index }">
          <DrDivider v-if="index > 0" />
          <DrMenuItem @invoke="item.execute">{{ item.title.toLowerCase() }} {{ index.toFixed() }}</DrMenuItem>
          <!-- @vue-expect-error -->
          <span :title="item.missing" />
          <!-- @vue-expect-error -->
          <span :title="index.toUpperCase()" />
        </template>
      </DrMenu>
    </template>
  </DrDropdown>
  <DrMenu :items="[0, null, false, undefined, '']" :aria="{ ariaLabel: 'Mixed' }">
    <template #item="{ item }">
      <DrDivider v-if="item == null" />
      <DrMenuItem v-else>{{ item.toString() }}</DrMenuItem>
    </template>
  </DrMenu>
  <!-- @vue-expect-error -->
  <DrMenu :items="actions" :item-key="action => action.execute" />
  <!-- @vue-expect-error -->
  <DrMenu :items="actions" :item-disabled="action => action.title" />
  <!-- @vue-expect-error -->
  <DrMenu :items="actions" :item-key="(item: number) => item" />
</template>
