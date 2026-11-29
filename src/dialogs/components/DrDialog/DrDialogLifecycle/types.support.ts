import type { DrDialogProps } from '@/dialogs/components/DrDialog/types';

export type DialogLifecycleProps = {
  open: boolean;
  ready?: boolean;
  invalidRoot?: boolean;
  active?: boolean;
  title?: string;
  description?: string;
  aria?: DrDialogProps['aria'];
  mode?: DrDialogProps['mode'];
  contextLabel?: string;
  outsideFocus?: boolean;
};
