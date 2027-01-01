<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { DrDialog, DrDivider, DrDropdown, DrMenu, DrMenuItem } from '@/index';
import type { MenuCommand, MenuLifecycleProps } from '@/collections/components/DrMenu/DrMenuLifecycle/types.support';

defineOptions({ inheritAttrs: false });

const props = defineProps<MenuLifecycleProps>();
const events = ref<Array<string>>([]);
const visible = ref(true);
const dialog = ref(false);
const omitted = ref<string>();
const after = useTemplateRef<HTMLButtonElement>('after');

function blocked(item: MenuCommand) {
  return props.allDisabled || item.disabled === true;
}

function recordOpen(open: boolean) {
  events.value.push(open ? 'open' : 'close');
}

function invoke(item: MenuCommand, index: number) {
  if (props.action === 'hide') {
    // Only the slot changes. Neither the array nor the menu's parent needs a new render.
    omitted.value = item.id;

    return;
  }

  events.value.push(`${item.id}:${index}`);

  if (props.action === 'focus') {
    after.value?.focus();
  } else if (props.action === 'remove') {
    visible.value = false;
  } else if (props.action === 'dialog') {
    dialog.value = true;
  }
}

function fallback(opener: HTMLElement | null) {
  return opener?.isConnected === true ? opener : after.value;
}
</script>

<template>
  <div>
    <button type="button">Before</button>

    <DrDropdown
      v-if="props.popup"
      popup="menu"
      :return-focus="fallback"
      @update:open="recordOpen"
    >
      <template #trigger="{ dom }">
        <button
          v-if="visible"
          v-bind="dom"
          type="button"
        >Tools</button>
      </template>

      <template #default="{ connection }">
        <DrMenu
          :connection="connection"
          :items="props.items"
          :item-key="item => item.id"
          :item-disabled="blocked"
          :aria="{ ariaLabel: 'Tools' }"
        >
          <template #item="{ item, index }">
            <DrDivider v-if="item.divider" />

            <DrMenuItem
              v-if="item.title"
              @invoke="() => invoke(item, index)"
            >{{ item.title }}</DrMenuItem>
          </template>
        </DrMenu>
      </template>
    </DrDropdown>

    <DrMenu
      v-else
      class="TestMenu"
      :items="props.items"
      :item-key="item => item.id"
      :item-disabled="blocked"
      :aria="{ ariaLabelledBy: 'tools-name', ariaDescribedBy: 'tools-help' }"
    >
      <template #item="{ item, index }">
        <DrDivider
          v-if="item.divider"
          class="TestDivider"
        />

        <DrMenuItem
          v-if="item.title && item.id !== omitted"
          class="TestCommand"
          :aria="{ ariaLabel: item.title }"
          @invoke="() => invoke(item, index)"
        >
          <span>{{ item.id }}</span>
        </DrMenuItem>
      </template>
    </DrMenu>

    <button
      ref="after"
      type="button"
    >After</button>

    <div id="tools-name">More tools</div>

    <div id="tools-help">Choose a command</div>

    <p data-testid="events">{{ events.join(',') }}</p>

    <DrDialog
      v-model="dialog"
      title="Command dialog"
    />
  </div>
</template>
