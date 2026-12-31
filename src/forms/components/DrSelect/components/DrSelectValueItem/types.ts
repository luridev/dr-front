import type { DrSelectOption, DrSelectSlots } from '@/forms/components/DrSelect/types';

export type DrSelectValueItemProps<T> = DrSelectOption<T> & {
  disabled: boolean;
  content: NonNullable<DrSelectSlots<T>['item']>;
};
