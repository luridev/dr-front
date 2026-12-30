import type { DrButtonAria } from '@/index';

export type NotebookButtonProps = {
  aria: Pick<DrButtonAria, 'ariaControls' | 'ariaExpanded' | 'ariaHasPopup'>;
  onClick: (event: MouseEvent) => void;
  onKeydown: (event: KeyboardEvent) => void;
};
