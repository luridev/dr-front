export type MultipleProps = {
  nested?: boolean;
  reject?: boolean;
  max?: number;
  disabled?: boolean;
  operation?: 'replace' | 'remove' | 'reverse' | 'restore' | 'select' | 'all' | 'lock' | 'unlock' | 'long';
};

export type Member = {
  id: number;
  label: string;
  locked: boolean;
};
