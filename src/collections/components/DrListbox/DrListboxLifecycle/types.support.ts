export type LifecycleProps = {
  items: ReadonlyArray<number>;
  value?: number | null;
  selected?: ReadonlyArray<number>;
  limit?: number;
  disabled?: ReadonlyArray<number>;
  grouped?: boolean;
  custom?: boolean;
  prefix?: string;
  named?: boolean;
  popup?: 'panel' | 'trigger';
  extraClass?: string;
};
