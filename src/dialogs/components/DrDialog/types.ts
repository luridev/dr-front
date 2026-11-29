export type DrDialogProps = {
  modelValue: boolean;
  id?: string | undefined;
  title: string;
  description?: string | undefined;
  role?: 'dialog' | 'alertdialog' | undefined;
  mode?: 'explicit' | 'dismissible' | undefined;
  initialFocus?: ((root: HTMLElement) => HTMLElement | null) | undefined;
  returnFocus?: ((opener: HTMLElement | null) => HTMLElement | null) | undefined;
};

export type DrDialogEmits = {
  'update:modelValue': [value: boolean];
};

export type DrDialogSlots = {
  default?: () => unknown;
  footer?: () => unknown;
};
