export type GroupedCollectionProps<T, G> = {
  items: ReadonlyArray<T>;
  itemKey?: ((item: T) => PropertyKey) | undefined;
  groupBy?: ((item: T) => G | null | undefined) | undefined;
};

export type CollectionGroup<T, G> = {
  group: NonNullable<G> | undefined;
  items: Array<{ item: T; index: number; key: unknown }>;
};
