import type { DrButtonBaseEmits, DrButtonBaseProps } from '@/actions/components/DrButtonBase/types';

export type { DrButtonAria, DrButtonState, DrButtonVariant } from '@/actions/components/DrButtonBase/types';

export type DrButtonMessage = string | ReadonlyArray<string>;

export type DrButtonProps = DrButtonBaseProps & {
  message?: DrButtonMessage;
};

export type DrButtonEmits = Pick<DrButtonBaseEmits, 'click' | 'pointerdown'>;
