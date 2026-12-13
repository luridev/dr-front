import type { Component, ComputedRef, MaybeRef, Ref } from 'vue';
import type { DrButtonState, DrButtonVariant } from '@/actions/components/DrButton/types';
import type { DrButtonSize } from '@/actions/types';
import type { DrDialogProps } from '@/dialogs/components/DrDialog/types';
import type {
  DrComponentDefinition,
  DrComponentProperties,
  DrComponentSlots,
} from '@/dynamicComponents/types';

export type DialogEventHandler<TArguments extends Array<unknown>> = (...args: TArguments) => void | Promise<void>;

export type DialogEventHandlers<TEvents extends object> = {
  [TEventName in keyof TEvents]?: TEvents[TEventName] extends Array<unknown>
    ? DialogEventHandler<TEvents[TEventName]>
    : never;
};

export type UseDialogOptions<TProps extends object> = {
  title: MaybeRef<string>;
  component: Component;
  props?: DrComponentProperties<TProps>;
  slots?: DrComponentSlots;
  footer?: DrComponentDefinition;
  closeOnBackdrop?: boolean;
};

export type UseDialog<TEvents extends object> = {
  id: string;
  canOpenModal: ComputedRef<boolean>;
  isOpen: Readonly<Ref<boolean>>;
  open: (handlers?: DialogEventHandlers<TEvents>, options?: DialogOpenOptions) => void;
  close: () => void;
};

export type DialogOpenOptions = {
  opener?: HTMLElement | null;
};

export type DrDialogOptions = Pick<DrDialogProps, 'title' | 'description' | 'aria' | 'mode'>;

export type DrDialogButtonOptions = {
  label?: string | undefined;
  state?: DrButtonState | undefined;
  size?: DrButtonSize | undefined;
  variant?: DrButtonVariant | undefined;
};

export type DrDialogMessageOptions = DrDialogOptions & {
  button?: DrDialogButtonOptions | undefined;
};

export type DrDialogConfirmOptions = DrDialogOptions & {
  confirmButton?: DrDialogButtonOptions | undefined;
  cancelButton?: DrDialogButtonOptions | undefined;
};

export type DrDialogService = {
  message: (options: DrDialogMessageOptions) => Promise<void>;
  confirm: (options: DrDialogConfirmOptions) => Promise<boolean>;
};
