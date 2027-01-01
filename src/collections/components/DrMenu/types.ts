import type { Slot } from 'vue';
import type { CollectionAria } from '@/collections/composables/useSelectionList/types';
import type { DrDropdownConnection } from '@/overlays/components/DrDropdown/types';

export type DrMenuAria = CollectionAria;

export type DrMenuProps<T> = {
  items: ReadonlyArray<T>;
  itemKey?: ((item: NoInfer<T>) => PropertyKey) | undefined;
  itemDisabled?: ((item: NoInfer<T>) => boolean) | undefined;
  aria?: DrMenuAria | undefined;
  connection?: DrDropdownConnection | undefined;
};

export type DrMenuSlots<T> = {
  item: Slot<{ item: T; index: number }>;
};
