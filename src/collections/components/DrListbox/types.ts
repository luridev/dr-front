import type { Slot } from 'vue';
import type { SelectionMode, SelectionProps, SelectionValue } from '@/collections/lib/createSelection/types';
import type { DrDropdownConnection } from '@/overlays/components/DrDropdown/types';

export type DrListboxMode = SelectionMode;
export type ListboxValue = string | number | boolean | bigint | symbol | object;

export type DrListboxAria = {
  ariaLabel?: string | undefined;
  ariaLabelledBy?: string | undefined;
  ariaDescribedBy?: string | undefined;
};

export type DrListboxProps<T extends ListboxValue, M extends DrListboxMode | undefined = 'single', G = ListboxValue> = {
  items: ReadonlyArray<T>;
  groupBy?: ((item: NoInfer<T>) => G | null | undefined) | undefined;
  aria?: DrListboxAria | undefined;
  connection?: DrDropdownConnection | undefined;
} & SelectionProps<NoInfer<T>, M>;

export type DrListboxEmits<T, M extends DrListboxMode | undefined = 'single'> = {
  'update:modelValue': [value: SelectionValue<T, M>];
};

export type ListboxItem<T> = {
  item: T;
  index: number;
  selected: boolean;
  active: boolean;
  disabled: boolean;
};

export type DrListboxSlots<T, G = ListboxValue> = {
  item?: Slot<ListboxItem<T>>;
  group?: Slot<{ group: NonNullable<G>; count: number }>;
};

export type DrListboxExposed = {
  focus(options?: FocusOptions): void;
};

export type ListboxRow<T> = Omit<ListboxItem<T>, 'active'> & { id: string };
