<script setup lang="ts" generic="T">
import { computed, toRaw, useTemplateRef } from 'vue';
import DrMenuScope from '@/collections/components/DrMenu/components/DrMenuScope/DrMenuScope.vue';
import { useMenuNavigation } from '@/collections/components/DrMenu/composables/useMenuNavigation/useMenuNavigation';
import { useCollectionKeys } from '@/collections/composables/useCollectionKeys/useCollectionKeys';
import { useDrTranslation } from '@/configuration/composables/useDrTranslation/useDrTranslation';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type { DrMenuProps, DrMenuSlots } from '@/collections/components/DrMenu/types';

defineOptions({ inheritAttrs: false });

const props = defineProps<DrMenuProps<T>>();
defineSlots<DrMenuSlots<T>>();

const menu = useTemplateRef<HTMLElement>('menu');
const { empty, scheduleUpdate, handleFocusin, handleKeydown } = useMenuNavigation(menu, props);
const t = useDrTranslation();
const labelledBy = computed(() => isNonBlankString(props.aria?.ariaLabelledBy) ? props.aria.ariaLabelledBy : undefined);
const label = computed(() => isNonBlankString(props.aria?.ariaLabel) ? props.aria.ariaLabel : t('menu.label'));

const entries = computed(() => props.items.map((item) => ({ item, identity: props.itemKey?.(item) ?? toRaw(item) })));
const keyOf = useCollectionKeys(() => entries.value.map((entry) => entry.identity));

const rows = computed(() => {
  // A separator value such as null may occur more than once.
  const occurrences = new Map<string, number>();

  return entries.value.map(({ item, identity }) => {
    const id = keyOf(identity);
    const occurrence = occurrences.get(id) ?? 0;
    occurrences.set(id, occurrence + 1);

    return { item, key: `${id}-${occurrence}`, disabled: props.itemDisabled?.(item) === true };
  });
});
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- Menu unless empty. -->
  <div
    :id="props.connection?.id"
    ref="menu"
    class="DrMenu"
    :class="$attrs.class"
    :role="empty ? 'status' : 'menu'"
    tabindex="-1"
    :aria-label="labelledBy == null ? label : undefined"
    :aria-labelledby="labelledBy"
    :aria-describedby="props.aria?.ariaDescribedBy"
    data-dr-focus-inset
    @focusin="handleFocusin"
    @keydown="handleKeydown"
    @mousedown.prevent
  >
    <DrMenuScope
      v-for="(row, index) in rows"
      :key="row.key"
      :disabled="row.disabled"
      :connection="props.connection"
      :schedule-update="scheduleUpdate"
    >
      <slot
        name="item"
        :item="row.item"
        :index="index"
      />
    </DrMenuScope>

    <div
      v-if="empty"
      class="DrMenu__empty"
    >{{ t('menu.empty') }}</div>
  </div>
</template>

<style scoped>
  .DrMenu {
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
    max-height: 24rem;
    padding: var(--dr-space-xsmall);
    overflow: auto;
    border-radius: var(--dr-border-radius-surface);
    background-color: var(--dr-color-background-primary);
    color: var(--dr-color-text-primary);
  }

  .DrMenu__empty {
    padding: var(--dr-space-small) var(--dr-space-medium);
    color: var(--dr-color-text-secondary);
    overflow-wrap: anywhere;
  }
</style>
