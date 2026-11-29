import type { ButtonHTMLAttributes } from 'vue';
import type { ActionAria, DrFocusRing } from '@/actions/types';

export type DrButtonState = 'normal' | 'warning' | 'danger';

export type DrButtonVariant = 'solid' | 'outline' | 'ghost';

export type DrButtonSize = 'small' | 'medium' | 'large';

export type DrButtonMessage = string | ReadonlyArray<string>;

export type DrButtonAria = ActionAria & {
  ariaInvalid?: boolean | undefined;
};

export type DrButtonProps = {
  id?: string | undefined;
  title?: string | undefined;
  tabindex?: number | undefined;
  form?: ButtonHTMLAttributes['form'];
  type?: 'button' | 'submit' | 'reset';
  state?: DrButtonState | undefined;
  variant?: DrButtonVariant | undefined;
  size?: DrButtonSize | undefined;
  focusRing?: DrFocusRing | undefined;
  disabled?: boolean;
  loading?: boolean;
  message?: DrButtonMessage;
  aria?: DrButtonAria | undefined;
};

export type DrButtonEmits = {
  click: [event: MouseEvent];
  pointerdown: [event: PointerEvent];
};
