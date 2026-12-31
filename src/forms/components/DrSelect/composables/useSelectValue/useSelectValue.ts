import { computed, provide, ref, toRaw } from 'vue';
import { useCollectionKeys } from '@/collections/composables/useCollectionKeys/useCollectionKeys';
import { listboxFieldKey } from '@/collections/keys';
import { createMultipleSelection } from '@/collections/lib/createSelection/createSelection';
import type { ComputedRef } from 'vue';
import type {
  DrSelectMode, DrSelectOption, DrSelectProps, DrSelectUpdate, DrSelectValue,
} from '@/forms/components/DrSelect/types';

function useOptionKeys(identities: ComputedRef<ReadonlyArray<unknown>>) {
  const keyOf = useCollectionKeys(identities);

  return computed(() => {
    const occurrences = new Map<unknown, number>();

    return identities.value.map((key) => {
      const occurrence = occurrences.get(key) ?? 0;
      occurrences.set(key, occurrence + 1);

      return `${keyOf(key)}-${occurrence}`;
    });
  });
}

export function useSelectValue<T, M extends DrSelectMode | undefined, C extends boolean | undefined>(
  props: DrSelectProps<T, DrSelectMode | undefined, boolean | undefined>,
  emit: (event: 'update:modelValue', value: DrSelectUpdate<T, M, C>) => void,
) {
  const multiple = computed(() => props.mode === 'multiple');
  const disabled = computed(() => props.disabled === true || props.items.length === 0);
  const identity = (item: T): unknown => props.itemKey == null ? toRaw(item) : props.itemKey(item);

  // Single accepts arbitrary values, including null and duplicates. Navigation follows positions.
  const entries = computed(() => props.items.map((item, index) => ({ item, index })));
  const identities = computed(() => props.items.map(identity));
  const rowKeys = useOptionKeys(identities);
  const single = computed(() => props.mode === 'multiple' ? undefined : props.modelValue);

  const selectedIndex = computed(() => {
    const item = single.value;

    return item === undefined ? -1 : identities.value.indexOf(identity(item));
  });

  const activeIndex = ref<number>();
  provide(listboxFieldKey, { activeIndex, model: single, rowKeys });

  function isDisabled(option: DrSelectOption<T>) {
    return props.itemDisabled?.(option.item) === true;
  }

  // Resolve labels and availability against the latest collection without changing the model.
  const byKey = computed(() => {
    const options = new Map<unknown, DrSelectOption<T>>();

    for (const entry of entries.value) {
      const key = identity(entry.item);

      if (!options.has(key)) {
        options.set(key, entry);
      }
    }

    return options;
  });

  const selected = computed<ReadonlyArray<DrSelectOption<T>>>(() => {
    if (props.mode === 'multiple') {
      return props.modelValue.map((item) => byKey.value.get(identity(item)) ?? { item, index: -1 });
    }

    const item = single.value;
    const index = selectedIndex.value;

    if (item === undefined) {
      return [];
    }

    return [props.itemKey == null ? { item, index } : entries.value[index] ?? { item, index }];
  });

  const valueKeys = useOptionKeys(computed(() => selected.value.map((entry) => identity(entry.item))));
  const values = computed(() => selected.value.map((entry) => entry.item));

  const valueProps = computed(() => {
    const first = selected.value[0];

    if (first == null) {
      return undefined;
    }

    const value = multiple.value ? { items: values.value } : { item: first.item };

    return value as DrSelectValue<T, M>;
  });

  const clear = computed(() => {
    if (props.clearable !== true || disabled.value) {
      return undefined;
    }

    if (props.mode === 'multiple') {
      const selection = createMultipleSelection<T>(props);
      const scope = selection.describe(values.value);

      return scope.checked ? scope.next : undefined;
    }

    const option = selected.value[0];

    return option != null && !isDisabled(option) ? () => undefined : undefined;
  });

  function update(value: T | Array<T> | undefined) {
    emit('update:modelValue', value as DrSelectUpdate<T, M, C>);
  }

  function handleSelection(option: DrSelectOption<T>) {
    if (!Object.is(option.item, single.value) && option.index !== selectedIndex.value) {
      update(option.item);
    }
  }

  return {
    multiple,
    disabled,
    entries,
    selectedIndex,
    activeIndex,
    selected,
    valueKeys,
    valueProps,
    isDisabled,
    clear,
    handleSelection,
    update,
  };
}
