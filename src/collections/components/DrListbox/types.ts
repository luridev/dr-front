import type { Ref, WatchSource } from 'vue';
import type {
  CollectionAria,
  CollectionEmits,
  CollectionExposed,
  CollectionMode,
  CollectionProps,
  CollectionSlots,
  CollectionValue,
} from '@/collections/composables/useSelectionList/types';

export type DrListboxMode = CollectionMode;
export type DrListboxAria = CollectionAria;
export type DrListboxExposed = CollectionExposed;
export type DrListboxEmits<T, M extends DrListboxMode | undefined = 'single'> = CollectionEmits<T, M>;
export type DrListboxSlots<T, G = CollectionValue> = CollectionSlots<T, G>;

export type DrListboxProps<T extends CollectionValue, M extends DrListboxMode | undefined = 'single', G = CollectionValue> =
  CollectionProps<T, M, G>;

export type ListboxField = {
  activeIndex: Ref<number | undefined>;
  model: Readonly<Ref<unknown>>;
  rowKeys: Readonly<Ref<ReadonlyArray<string>>>;
} | {
  resetOn: Array<WatchSource>;
};
