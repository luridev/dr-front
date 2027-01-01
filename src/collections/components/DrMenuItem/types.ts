import type { CollectionAria } from '@/collections/composables/useSelectionList/types';

export type DrMenuItemAria = CollectionAria;

export type DrMenuItemProps = {
  aria?: DrMenuItemAria | undefined;
};

export type DrMenuItemEmits = {
  invoke: [];
};

export type DrMenuItemSlots = {
  default: () => unknown;
};
