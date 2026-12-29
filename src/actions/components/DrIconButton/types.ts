import type { ActionAria, ButtonEmits, ButtonExposed, DrButtonSize, DrFocusRing } from '@/actions/types';

export type DrIconButtonAria = ActionAria;

export type DrIconButtonProps = {
  title: string;
  id?: string | undefined;
  size?: DrButtonSize | undefined;
  aria?: DrIconButtonAria | undefined;
  disabled?: boolean | undefined;
  tabindex?: number | undefined;
  focusRing?: DrFocusRing | undefined;
};

export type DrIconButtonEmits = ButtonEmits;

export type DrIconButtonExposed = ButtonExposed;

export type DrIconButtonSlots = {
  default: () => unknown;
};
