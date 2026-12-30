import { computed, toRaw, useId } from 'vue';
import { useCollectionKeys } from '@/collections/composables/useCollectionKeys/useCollectionKeys';
import type { CollectionGroup, GroupedCollectionProps } from '@/collections/composables/useGroupedCollection/types';

export function useGroupedCollection<T, G>(props: GroupedCollectionProps<T, G>) {
  const uid = useId();

  const collection = computed(() => {
    const identity = props.itemKey ?? toRaw<T>;
    const keys = new Set<unknown>();
    const groups = new Map<unknown, CollectionGroup<T, G>>();

    props.items.forEach((item, index) => {
      if (item == null) {
        return;
      }

      const key = identity(item);

      if (keys.has(key)) {
        return;
      }

      keys.add(key);
      const group = props.groupBy?.(item) ?? undefined;
      const groupKey = toRaw(group);
      let section = groups.get(groupKey);

      if (section == null) {
        section = { group, items: [] };
        groups.set(groupKey, section);
      }

      section.items.push({ item, index, key });
    });

    return { keys, groups };
  });

  const rowKey = useCollectionKeys(() => Array.from(collection.value.keys));
  const sectionKey = useCollectionKeys(() => Array.from(collection.value.groups.keys()));

  return computed(() => Array.from(collection.value.groups, ([key, section]) => {
    const id = `${uid}-group-${sectionKey(key)}`;

    return {
      id,
      group: section.group,
      labelId: section.group == null ? undefined : id,
      rows: section.items.map((row) => ({ ...row, id: `${uid}-option-${rowKey(row.key)}` })),
    };
  }));
}
