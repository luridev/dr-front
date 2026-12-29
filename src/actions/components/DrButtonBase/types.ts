import type { ButtonHTMLAttributes } from 'vue';
import type { ActionAria, ButtonEmits, ButtonExposed, DrButtonSize, DrFocusRing } from '@/actions/types';

export type DrButtonState = 'normal' | 'warning' | 'danger';

export type DrButtonVariant = 'solid' | 'outline' | 'ghost';

export type DrButtonAria = ActionAria & {
  ariaInvalid?: boolean | undefined;
};

export type DrButtonBaseProps = {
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
  aria?: DrButtonAria | undefined;
};

export type DrButtonBaseEmits = ButtonEmits;

export type DrButtonBaseExposed = ButtonExposed;
