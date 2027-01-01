export type Place = {
  code: string;
  name: string;
  locked?: boolean;
};

export type ContractProps = {
  items?: ReadonlyArray<Place>;
  value?: string;
  response?: 'reject' | 'upper' | 'advance';
  readonly?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  cancelKeys?: boolean;
  external?: boolean;
  maxLength?: number;
};
