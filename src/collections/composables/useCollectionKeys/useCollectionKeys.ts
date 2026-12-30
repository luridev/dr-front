import { computed, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import type { CollectionKeys } from '@/collections/composables/useCollectionKeys/types';

export function useCollectionKeys<T>(collection: MaybeRefOrGetter<ReadonlyArray<T>>) {
  // Dependent computed values can read the new collection before a queued watcher would run.
  const keys = computed<CollectionKeys<T>>((previous) => {
    let counter = previous?.counter ?? 0;
    const items = toValue(collection);
    const nextKeys = new Map<T, string>();

    for (const item of items) {
      const existingKey = previous?.map.get(item);

      if (existingKey != null) {
        nextKeys.set(item, existingKey);
      } else {
        counter += 1;
        nextKeys.set(item, `collection-key-${counter}`);
      }
    }

    return { map: nextKeys, counter };
  });

  return (item: T) => {
    const key = keys.value.map.get(item);

    if (key == null) {
      throw new Error('Collection key not found');
    }

    return key;
  };
}
