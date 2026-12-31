import type { OverlayReturnFocus } from '@/overlays/types';

export type DrDialogAria = {
  role?: 'dialog' | 'alertdialog' | undefined;
};

export type DrDialogProps = {
  modelValue: boolean;
  id?: string | undefined;
  title: string;
  description?: string | undefined;
  aria?: DrDialogAria | undefined;
  mode?: 'explicit' | 'dismissible' | undefined;
  initialFocus?: ((root: HTMLElement) => HTMLElement | null) | undefined;
  returnFocus?: OverlayReturnFocus | undefined;
};

export type DrDialogEmits = {
  'update:modelValue': [value: boolean];
};

export type DrDialogSlots = {
  default?: () => unknown;
  footer?: () => unknown;
};
