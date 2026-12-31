export type SelectCollectionOperation = 'reverse' | 'splice' | 'replace' | 'add' | 'clear' | 'restore' |
  'copy' | 'rename' | 'last' | 'shrink' | 'remove' | 'return' | 'clone-first';

export type SelectCollectionsProps = {
  operation?: SelectCollectionOperation;
  stateful?: boolean;
};

export type SelectCollectionItem = {
  id: number;
  label: string;
};

export type TestItemProps = {
  item: SelectCollectionItem;
};
