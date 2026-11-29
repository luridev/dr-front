import type { DrDialogSurfaceProps } from '@/dialogs/components/DrDialogSurface/types';
import type { DrDialogButtonOptions } from '@/dialogs/types';

export type DrDialogPromptProps = Pick<DrDialogSurfaceProps, 'title' | 'description' | 'role' | 'close'> & {
  button?: DrDialogButtonOptions | undefined;
  cancelButton?: DrDialogButtonOptions | undefined;
  answer: (confirmed: boolean) => void;
};
