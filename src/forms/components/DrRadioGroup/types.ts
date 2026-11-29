import type { DrControlFieldProps } from '@/forms/components/DrControl/types';

export type DrRadioGroupSlots<T> = {
  label?: () => unknown;
  item: (props: { item: T; index: number; checked: boolean; disabled: boolean }) => unknown;
};

export type DrRadioGroupDirection = 'row' | 'column';

export type DrRadioGroupProps<T> = DrControlFieldProps & {
  items: ReadonlyArray<T>;
  direction?: DrRadioGroupDirection;
};
