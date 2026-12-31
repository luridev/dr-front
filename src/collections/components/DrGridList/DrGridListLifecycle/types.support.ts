export type GridRecord = {
  id: number;
};

export type LifecycleProps = {
  items: ReadonlyArray<number>;
  value?: number | null;
  selected?: ReadonlyArray<number>;
  limit?: number;
  disabled?: ReadonlyArray<number>;
  grouped?: boolean;
  popup?: 'trigger' | 'panel';
  refresh?: 'copy' | 'replace';
  actions?: ReadonlyArray<number>;
  popupAction?: number;
  activeOnly?: boolean;
  fields?: boolean;
  nested?: boolean;
  blocked?: boolean;
  extraClass?: string;
};
