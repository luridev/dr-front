import type {
  CollectionAria,
  CollectionEmits,
  CollectionExposed,
  CollectionMode,
  CollectionProps,
  CollectionSlots,
  CollectionValue,
} from '@/collections/composables/useSelectionList/types';

export type DrGridListMode = CollectionMode;
export type DrGridListAria = CollectionAria;
export type DrGridListExposed = CollectionExposed;
export type DrGridListEmits<T, M extends DrGridListMode | undefined = 'single'> = CollectionEmits<T, M>;
export type DrGridListSlots<T, G = CollectionValue> = CollectionSlots<T, G>;

export type DrGridListProps<T extends CollectionValue, M extends DrGridListMode | undefined = 'single', G = CollectionValue> =
  CollectionProps<T, M, G> & ({
    mode?: 'single' | undefined;
    selectGroups?: undefined;
  } | {
    mode: 'multiple';
    selectGroups?: boolean;
  });
