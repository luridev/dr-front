export type SelectionMode = 'single' | 'multiple';

export type SelectionValue<T, M extends SelectionMode | undefined> = M extends 'multiple' ? Array<T> : T;

export type SelectionProps<T, M extends SelectionMode | undefined> = {
  itemKey?: ((item: T) => PropertyKey) | undefined;
  itemDisabled?: ((item: T) => boolean) | undefined;
} & ({
  mode?: (M & 'single') | undefined;
  modelValue: M extends 'multiple' ? never : T | null | undefined;
  max?: undefined;
} | {
  mode: M & 'multiple';
  modelValue: M extends 'multiple' ? ReadonlyArray<T> : never;
  max?: (M extends 'multiple' ? number : never) | undefined;
});

export type Selection<T, Value> = {
  full: boolean;
  has: (key: unknown) => boolean;
  next: (item: T) => Value | undefined;
  describe?: (scope: ReadonlyArray<T>) => SelectionScope<Value>;
};

export type SelectionScope<Value> = {
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  next: () => Value | undefined;
};
