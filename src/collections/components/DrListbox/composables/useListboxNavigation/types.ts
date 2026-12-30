import type { Ref } from 'vue';
import type { ListboxRow } from '@/collections/components/DrListbox/types';
import type { DrDropdownConnection } from '@/overlays/components/DrDropdown/types';

export type ListboxNavigationOptions<T> = {
  list: Readonly<Ref<HTMLElement | null>>;
  rows: Readonly<Ref<ReadonlyArray<ListboxRow<T>>>>;
  connection: () => DrDropdownConnection | undefined;
  choose: (row: ListboxRow<T>) => void;
};
