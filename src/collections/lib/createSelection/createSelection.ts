import { toRaw } from 'vue';
import type { Selection, SelectionMode, SelectionProps, SelectionValue } from '@/collections/lib/createSelection/types';

export function createSelection<T, M extends SelectionMode | undefined>(
  props: SelectionProps<T, M>,
): Selection<T, SelectionValue<T, M>>;

export function createSelection<T>(props: SelectionProps<T, SelectionMode | undefined>): Selection<T, T | Array<T>> {
  if (props.mode === 'multiple') {
    return createMultipleSelection(props);
  }

  const identity = props.itemKey ?? toRaw<T>;
  const selected = props.modelValue == null ? undefined : identity(props.modelValue);

  return {
    full: false,
    has: (key) => selected != null && selected === key,
    next: (item) => props.itemDisabled?.(item) === true ? undefined : item,
  };
}

export function createMultipleSelection<T>(props: SelectionProps<T, 'multiple'>) {
  const identity: (item: T) => unknown = props.itemKey ?? toRaw<T>;
  const model = props.modelValue;
  const keys = new Set<unknown>(model.map((item) => identity(item)));
  // Match the strict comparison used by single selection, including NaN.
  keys.delete(NaN);
  const max = props.max;
  const free = max != null && Number.isInteger(max) && max >= 0 ? max - model.length : Infinity;

  // A row, a group and the visible results can all supply a scope of unique items.
  function describe(scope: ReadonlyArray<T>) {
    const eligible = scope.filter((item) => props.itemDisabled?.(item) !== true && !Number.isNaN(identity(item)));
    const missing = eligible.filter((item) => !keys.has(identity(item)));
    const checked = eligible.length > 0 && missing.length === 0;
    const indeterminate = missing.length > 0 && missing.length < eligible.length;
    const disabled = eligible.length === 0 || (!checked && missing.length > free);

    function next() {
      if (disabled) {
        return undefined;
      }

      if (!checked) {
        return [...model, ...missing];
      }

      const remove = new Set(eligible.map((item) => identity(item)));

      return model.filter((item) => !remove.has(identity(item)));
    }

    return { checked, indeterminate, disabled, next };
  }

  function toggle(scope: ReadonlyArray<T>) {
    return describe(scope).next();
  }

  return {
    full: free <= 0,
    has: (key: unknown) => keys.has(key),
    next: (item: T) => toggle([item]),
    describe,
    toggle,
  };
}
