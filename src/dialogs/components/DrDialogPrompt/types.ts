import type { DrDialogButtonOptions, DrDialogOptions } from '@/dialogs/types';

export type DrDialogPromptProps = Omit<DrDialogOptions, 'mode'> & {
  button?: DrDialogButtonOptions | undefined;
  cancelButton?: DrDialogButtonOptions | undefined;
  close?: (() => void) | undefined;
  answer: (confirmed: boolean) => void;
};
