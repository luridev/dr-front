import type { DrButtonProps } from '@/actions/components/DrButton/types';

export type DrButtonContractProps = Pick<DrButtonProps,
  'title' | 'tabindex' | 'aria' | 'message' | 'disabled' | 'loading' | 'focusRing' | 'size'> & {
    iconSize?: number;
    iconClass?: string;
    incomingClass?: string;
    conditionalClass?: boolean;
  };

export type DrButtonFormProps = Pick<DrButtonProps, 'disabled' | 'loading'> & {
  outside?: boolean;
};
