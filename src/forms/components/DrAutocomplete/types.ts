import type { Slot } from 'vue';
import type { DrInputAria, DrInputEmits, DrInputProps } from '@/forms/components/DrInput/types';
import type { DrInputBaseSlots } from '@/forms/components/DrInputBase/types';

export type DrAutocompleteAria = Pick<DrInputAria,
  'ariaLabel' | 'ariaLabelledBy' | 'ariaDescribedBy' | 'ariaInvalid' | 'clearButtonAriaLabel'>;

export type DrAutocompleteProps<T> = Omit<DrInputProps, 'type' | 'aria'> & {
  items: ReadonlyArray<T>;
  itemText: (item: NoInfer<T>) => string;
  itemKey?: ((item: NoInfer<T>) => PropertyKey) | undefined;
  itemDisabled?: ((item: NoInfer<T>) => boolean) | undefined;
  search?: ((item: NoInfer<T>, query: string) => boolean) | undefined;
  aria?: DrAutocompleteAria | undefined;
};

export type DrAutocompleteOption<T> = {
  item: T;
  index: number;
};

export type DrAutocompleteSlots<T> = DrInputBaseSlots & {
  label?: Slot;
  item?: Slot<DrAutocompleteOption<T> & { active: boolean; disabled: boolean }>;
};

export type DrAutocompleteEmits = DrInputEmits;

export type DrAutocompleteExposed = {
  focus(options?: FocusOptions): void;
};
