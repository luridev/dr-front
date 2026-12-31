import type { Slot } from 'vue';
import type { SelectionMode, SelectionProps, SelectionScope, SelectionValue } from '@/collections/lib/createSelection/types';
import type { DrDropdownConnection } from '@/overlays/components/DrDropdown/types';

export type CollectionMode = SelectionMode;
export type CollectionValue = string | number | boolean | bigint | symbol | object;

export type CollectionAria = {
  ariaLabel?: string | undefined;
  ariaLabelledBy?: string | undefined;
  ariaDescribedBy?: string | undefined;
};

export type CollectionProps<T extends CollectionValue, M extends CollectionMode | undefined = 'single', G = CollectionValue> = {
  items: ReadonlyArray<T>;
  groupBy?: ((item: NoInfer<T>) => G | null | undefined) | undefined;
  aria?: CollectionAria | undefined;
  connection?: DrDropdownConnection | undefined;
} & SelectionProps<NoInfer<T>, M>;

export type CollectionEmits<T, M extends CollectionMode | undefined = 'single'> = {
  'update:modelValue': [value: SelectionValue<T, M>];
};

export type CollectionItem<T> = {
  item: T;
  index: number;
  selected: boolean;
  active: boolean;
  disabled: boolean;
};

export type CollectionSlots<T, G = CollectionValue> = {
  item?: Slot<CollectionItem<T>>;
  group?: Slot<{ group: NonNullable<G>; count: number }>;
};

export type CollectionExposed = {
  focus(options?: FocusOptions): void;
};

export type CollectionRow<T> = Omit<CollectionItem<T>, 'active'> & { id: string };

export type GroupToggle<Value> = SelectionScope<Value> & {
  id: string;
  selected: false;
};
