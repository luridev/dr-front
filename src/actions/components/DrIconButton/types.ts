import type { ActionAria, DrFocusRing } from '@/actions/types';

export type DrIconButtonAria = ActionAria;

export type DrIconButtonProps = {
  title: string;
  id?: string | undefined;
  aria?: DrIconButtonAria | undefined;
  disabled?: boolean | undefined;
  tabindex?: number | undefined;
  focusRing?: DrFocusRing | undefined;
};

export type DrIconButtonEmits = {
  click: [event: MouseEvent];
  pointerdown: [event: PointerEvent];
};

export type DrIconButtonSlots = {
  default: () => unknown;
};
