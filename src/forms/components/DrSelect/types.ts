import type { Slot } from 'vue';
import type { CollectionMode, CollectionValue } from '@/collections/composables/useSelectionList/types';
import type { DrControlFieldProps } from '@/forms/components/DrControl/types';
import type { DrDropdownConnection } from '@/overlays/components/DrDropdown/types';

export type DrSelectMode = CollectionMode;
export type DrSelectMultipleItem<T> = T & CollectionValue;

export type DrSelectOption<T> = {
  item: T;
  index: number;
};

export type DrSelectItemSlotProps<T> = DrSelectOption<T> & {
  selected: boolean;
  active: boolean;
  disabled: boolean;
};

export type DrSelectValue<T, M> = M extends 'multiple' ? { items: ReadonlyArray<T> } : { item: T };

export type DrSelectUpdate<T, M, C> = M extends 'multiple' ? Array<T> : T | (C extends true ? undefined : never);

export type DrSelectProps<
  T, M extends DrSelectMode | undefined = 'single', C extends boolean | undefined = boolean,
> = DrControlFieldProps & {
  placeholder?: string | undefined;
  emptyText?: string | undefined;
  itemKey?: ((item: NoInfer<T>) => PropertyKey) | undefined;
  itemDisabled?: ((item: NoInfer<T>) => boolean) | undefined;
  clearable?: (C & boolean) | undefined;
} & ({
  mode?: (M & 'single') | undefined;
  items: ReadonlyArray<T>;
  modelValue: M extends 'multiple' ? never : T | undefined;
  max?: undefined;
} | {
  mode: M & 'multiple';
  items: ReadonlyArray<DrSelectMultipleItem<T>>;
  modelValue: M extends 'multiple' ? ReadonlyArray<DrSelectMultipleItem<NoInfer<T>>> : never;
  max?: (M extends 'multiple' ? number : never) | undefined;
});

export type DrSelectEmits<
  T, M extends DrSelectMode | undefined = 'single', C extends boolean | undefined = false,
> = {
  'update:modelValue': [value: DrSelectUpdate<T, M, C>];
};

export type DrSelectSlots<T, M extends DrSelectMode | undefined = 'single'> = {
  label?: Slot;
  item?: Slot<DrSelectItemSlotProps<T>>;
  value?: Slot<DrSelectValue<T, M>>;
};

export type DrSelectPanel<T> = {
  modal: boolean;
  connection: DrDropdownConnection;
  content: DrSelectSlots<T>['item'];
};

export type DrSelectExposed = {
  focus(options?: FocusOptions): void;
};
