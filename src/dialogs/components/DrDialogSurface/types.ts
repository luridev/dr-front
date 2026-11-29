export type DrDialogSurfaceProps = {
  id: string;
  title: string;
  description?: string | undefined;
  role?: 'dialog' | 'alertdialog' | undefined;
  close?: (() => void) | undefined;
  initialFocus?: ((root: HTMLElement) => HTMLElement | null) | undefined;
  focusTitle?: boolean;
};

export type DrDialogSurfaceSlots = {
  default: () => unknown;
  title?: () => unknown;
  footer?: () => unknown;
};
