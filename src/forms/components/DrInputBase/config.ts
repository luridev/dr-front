import type { DrInputBaseProps } from '@/forms/components/DrInputBase/types';

export const inputDefaults = {
  type: 'text',
  clearable: true,
  disabled: false,
  readonly: false,
  spellCheck: undefined,
} as const satisfies DrInputBaseProps;
