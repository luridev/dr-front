import type { Slot } from 'vue';
import type { ListboxItem } from '@/collections/components/DrListbox/types';

export type DrListboxOptionProps<T> = ListboxItem<T> & {
  id: string;
  multiple: boolean;
  itemSlot?: Slot<ListboxItem<T>> | undefined;
  fallback: (value: T, index: number, kind: 'listbox.option') => string;
};
