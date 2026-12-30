import type { DrDialogAria } from '@/dialogs/components/DrDialog/types';

export type DrDialogSurfaceProps = {
  id: string;
  title: string;
  hideTitle?: boolean;
  description?: string | undefined;
  role?: DrDialogAria['role'];
  close?: (() => void) | undefined;
  initialFocus?: ((root: HTMLElement) => HTMLElement | null) | undefined;
  focusTitle?: boolean;
};

export type DrDialogSurfaceSlots = {
  default: () => unknown;
  title?: () => unknown;
  footer?: () => unknown;
};
