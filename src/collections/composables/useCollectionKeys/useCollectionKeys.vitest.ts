import { describe, expect, it } from 'vitest';
import { computed, shallowRef } from 'vue';
import { useCollectionKeys } from '@/collections/composables/useCollectionKeys/useCollectionKeys';

describe('useCollectionKeys', () => {
  it('provides unique stable keys synchronously when collections are replaced or reordered', () => {
    const first = { id: 1 };
    const second = { id: 1 };
    const items = shallowRef([first, second]);
    const key = useCollectionKeys(items);
    const keys = computed(() => items.value.map(key));
    const initial = keys.value;
    expect(new Set(initial).size).toBe(2);

    const third = { id: 1 };
    items.value = [second, third, first];
    expect(keys.value).toStrictEqual([initial[1], key(third), initial[0]]);
    expect(new Set(keys.value).size).toBe(3);
    items.value = [third];
    expect(() => key(first)).toThrow(/collection key/i);
    expect(keys.value).toStrictEqual([key(third)]);
  });
});
