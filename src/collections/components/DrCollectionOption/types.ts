import type { Slot } from 'vue';
import type { CollectionItem } from '@/collections/composables/useSelectionList/types';

export type DrCollectionOptionProps<T> = CollectionItem<T> & {
  id: string;
  grid?: boolean;
  logicalActive?: boolean;
  multiple: boolean;
  itemSlot?: Slot<CollectionItem<T>> | undefined;
  fallback: (value: T, index: number, kind: 'listbox.option') => string;
};
