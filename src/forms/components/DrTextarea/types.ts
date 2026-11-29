import type { ControlState, DrControlFieldProps, DrControlKind } from '@/forms/components/DrControl/types';
import type { DrTextareaBaseEmits, DrTextareaBaseProps } from '@/forms/components/DrTextareaBase/types';

export type DrTextareaAria = {
  clearButtonAriaLabel?: string | undefined;
};

export type DrTextareaMode = 'textarea' | 'content';

export type DrTextareaProps = DrControlFieldProps &
  Pick<
    DrTextareaBaseProps,
    'maxLength' | 'placeholder' | 'rows' | 'readonly' | 'inputMode' | 'enterKeyHint' | 'spellCheck' | 'autoCapitalize' | 'autoCorrect'
  > & {
    aria?: DrTextareaAria | undefined;
    clearable?: boolean;
    kind?: DrControlKind;
    mode?: DrTextareaMode;
  };

export type DrTextareaContentSlotProps = {
  id: string;
  labelId?: string | undefined;
  state: ControlState;
  disabled: boolean;
  describedBy?: string | undefined;
};

export type DrTextareaActionsSlotProps = {
  id: string;
  disabled: boolean;
  readonly: boolean;
};

export type DrTextareaSlots = {
  content?: (props: DrTextareaContentSlotProps) => unknown;
  actions?: (props: DrTextareaActionsSlotProps) => unknown;
};

export type DrTextareaEmits = DrTextareaBaseEmits;

export type DrTextareaModelProps = {
  modelValue: string;
};

export type DrTextareaModelEmits = {
  'update:modelValue': [value: string];
};

export type DrTextareaExposed = {
  focus: (options?: FocusOptions) => void;
};
