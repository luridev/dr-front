export type DrInputNativeAttributesProps = {
  overrideAttrs?: boolean;
  cancelEnter?: boolean;
  rejectClear?: boolean;
};

export type DrInputNativeAttributesKey = {
  native: boolean;
  repeat: boolean;
  defaultPrevented: boolean;
};

export type DrInputNativeAttributesField = 'plain' | 'masked' | 'number' | 'date' | 'time';

export type DrInputNativeAttributesFocus = {
  field: DrInputNativeAttributesField;
  native: boolean;
  fromInput: boolean;
};
