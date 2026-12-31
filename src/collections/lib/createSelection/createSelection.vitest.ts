import { describe, expect, it } from 'vitest';
import { reactive, readonly } from 'vue';
import { createMultipleSelection, createSelection } from '@/collections/lib/createSelection/createSelection';

describe('createSelection', () => {
  it('distinguishes empty choices from falsy items and never unwraps an array item', () => {
    for (const modelValue of [null, undefined]) {
      const empty = createSelection({ modelValue, itemKey: (value: string) => value.length });
      expect(empty.has(0)).toBe(false);
      expect(empty.next('')).toBe('');
    }

    for (const modelValue of [false, 0, '']) {
      const current = createSelection({ modelValue });
      expect(current.full).toBe(false);
      expect(current.has(modelValue)).toBe(true);
      expect(current.has(null)).toBe(false);
      expect(current.next(modelValue)).toBe(modelValue);
    }

    const record = [1, 2];
    const array = createSelection({ modelValue: readonly(record) });
    expect(array.has(record)).toBe(true);
    expect(array.has([...record])).toBe(false);
    expect(array.next(record)).toBe(record);
  });

  it('uses the consumer key for a replacement and checks single selection at the point of action', () => {
    const current = createSelection({
      modelValue: { id: 0 },
      itemKey: (item) => item.id,
      itemDisabled: (item) => item.id === 1,
    });

    expect(current.has(0)).toBe(true);
    expect(current.has('0')).toBe(false);
    expect(current.next({ id: 1 })).toBeUndefined();
    const replacement = { id: 0 };
    expect(current.next(replacement)).toBe(replacement);
  });

  it('preserves strict identity for keys and raw objects in a multi-selection', () => {
    const record = { id: 0 };
    const selected = createSelection({ mode: 'multiple', modelValue: [reactive(record)] });
    expect(selected.has(record)).toBe(true);
    expect(selected.has({ ...record })).toBe(false);
    expect(selected.next(readonly(record))).toStrictEqual([]);
    const distinct = createMultipleSelection({ mode: 'multiple', modelValue: [NaN, 0] });
    expect(distinct.has(NaN)).toBe(false);
    expect(distinct.has(-0)).toBe(true);
    expect(distinct.has('0')).toBe(false);
    expect(distinct.toggle([NaN])).toBeUndefined();
  });

  it('passes only the item to a key function with an optional second argument', () => {
    const modelValue = ['11', '22', '33'];
    const options = { mode: 'multiple' as const, modelValue, itemKey: parseInt };
    const current = createMultipleSelection(options);

    expect(current.has(22)).toBe(true);
    expect(current.next('22')).toStrictEqual(['11', '33']);

    const full = createMultipleSelection({ ...options, max: 3 });
    expect(full.next('33')).toStrictEqual(['11', '22']);
    expect(full.toggle(['11', '33'])).toStrictEqual(['22']);

    const partial = createMultipleSelection({ ...options, max: 4 });
    expect(partial.toggle(['33', '44'])).toStrictEqual(['11', '22', '33', '44']);
  });

  it('permits removal above the limit without losing hidden or locked choices', () => {
    const modelValue = Object.freeze([1, 2, 3]);

    const current = createMultipleSelection({
      mode: 'multiple', modelValue, max: 0, itemDisabled: (item) => item === 2,
    });

    expect(current.full).toBe(true);
    expect(current.next(2)).toBeUndefined();
    expect(current.next(4)).toBeUndefined();
    expect(current.next(1)).toStrictEqual([2, 3]);
    expect(current.toggle([2, 3])).toStrictEqual([1, 2]);
    expect(current.toggle([])).toBeUndefined();
  });

  it('adds a partial scope atomically, appending only new instances in scope order', () => {
    const locked = { id: 0 };
    const previous = { id: 1 };
    const other = { id: 4 };
    const modelValue = Object.freeze([previous, locked, other]);

    const options = {
      mode: 'multiple' as const,
      itemKey: (item: typeof previous) => item.id,
      itemDisabled: (item: typeof previous) => item.id === 0,
      modelValue,
    };

    const first = { id: 3 };
    const second = { id: 2 };
    const scope = [first, { ...previous }, locked, second];
    expect(createMultipleSelection({ ...options, max: 4 }).toggle(scope)).toBeUndefined();
    const current = createMultipleSelection({ ...options, max: 5 });
    const result = current.toggle(scope);
    expect(result).toStrictEqual([previous, locked, other, first, second]);
    expect(result?.[0]).toBe(previous);
    expect(result?.[3]).toBe(first);
    expect(current.has(3)).toBe(false);
    expect(current.toggle([{ ...previous }])).toStrictEqual([locked, other]);
  });

  it('describes the editable part of a group independently of hidden and locked choices', () => {
    const props = { mode: 'multiple' as const, modelValue: [99, 1, 2], itemDisabled: (item: number) => item === 1 };
    const limited = createMultipleSelection({ ...props, max: 4 });
    const partial = limited.describe([1, 2, 3]);
    expect(partial).toMatchObject({ checked: false, indeterminate: true, disabled: false });
    expect(partial.next()).toStrictEqual([99, 1, 2, 3]);
    const tooLarge = limited.describe([2, 3, 4]);
    expect(tooLarge).toMatchObject({ checked: false, indeterminate: true, disabled: true });
    expect(tooLarge.next()).toBeUndefined();
    expect(limited.describe([1])).toMatchObject({ checked: false, indeterminate: false, disabled: true });
    expect(limited.describe([1, 3])).toMatchObject({ checked: false, indeterminate: false, disabled: false });
    const over = createMultipleSelection({ ...props, max: 1 }).describe([1, 2]);
    expect(over).toMatchObject({ checked: true, indeterminate: false, disabled: false });
    expect(over.next()).toStrictEqual([99, 1]);
  });

  it('applies only nonnegative integer limits and keeps max one in multiple mode', () => {
    for (const max of [undefined, -1, 0.5, Infinity, NaN]) {
      const current = createMultipleSelection({ mode: 'multiple', modelValue: [0], max });
      expect(current.full).toBe(false);
      expect(current.next(1)).toStrictEqual([0, 1]);
    }

    const one = createMultipleSelection<number>({ mode: 'multiple', modelValue: [], max: 1 });
    expect(one.full).toBe(false);
    expect(one.next(0)).toStrictEqual([0]);
    const full = createMultipleSelection({ mode: 'multiple', modelValue: [0], max: 1 });
    expect(full.full).toBe(true);
    expect(full.next(1)).toBeUndefined();
    expect(full.next(0)).toStrictEqual([]);
  });
});
