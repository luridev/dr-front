export type SelectPrimitive = boolean | number | string | null;

export type SelectClearProps = {
  clearable?: boolean;
  disabled?: boolean;
  empty?: boolean;
  locked?: boolean;
};

export type SelectPopupProps = {
  before?: boolean;
  after?: boolean;
  disabled?: boolean;
  primitives?: ReadonlyArray<SelectPrimitive>;
  extraClass?: string;
};

export type DrSelectGalleryProps = {
  label?: string;
  slotLabel?: string;
  placeholder?: string;
  values?: 'mixed' | 'objects';
  operation?: 'select-first' | 'select-last' | 'clone-model' | 'replace-items';
  response?: 'reject' | 'clone';
};

export type SelectGalleryItem = number | string | { id: number };
