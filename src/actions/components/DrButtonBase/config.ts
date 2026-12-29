import type { DrButtonBaseProps } from '@/actions/components/DrButtonBase/types';

export const buttonDefaults = {
  type: 'button',
  state: 'normal',
  variant: 'outline',
  size: 'medium',
  focusRing: 'outside',
  disabled: false,
  loading: false,
} as const satisfies DrButtonBaseProps;
