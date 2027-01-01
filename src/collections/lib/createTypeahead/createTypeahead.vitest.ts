import { describe, expect, it } from 'vitest';
import { createTypeahead } from '@/collections/lib/createTypeahead/createTypeahead';

describe('createTypeahead', () => {
  const commands = ['  Archive', 'Save', 'Add', 'Save as'];

  it('starts after the current command and cycles on a repeated initial', () => {
    const search = createTypeahead<string>((label) => label);
    expect(search.find({ key: 'a', timeStamp: 0 }, commands, undefined)).toBe('  Archive');
    expect(search.find({ key: 'A', timeStamp: 50 }, commands, 0)).toBe('Add');
    expect(search.find({ key: 'a', timeStamp: 60 }, commands, 2)).toBe('  Archive');
    expect(search.find({ key: 'a', timeStamp: 80 }, commands, 3)).toBe('  Archive');
  });

  it('refines the current match, wraps around, and resets after a pause or navigation', () => {
    const search = createTypeahead<string>((label) => label);
    expect(search.find({ key: 'a', timeStamp: 900 }, commands, 1)).toBe('Add');
    expect(search.find({ key: 'r', timeStamp: 920 }, commands, 2)).toBe('  Archive');
    expect(search.find({ key: 'c', timeStamp: 980 }, commands, 0)).toBe('  Archive');
    expect(search.find({ key: 's', timeStamp: 2000 }, commands, 0)).toBe('Save');
    search.reset();
    expect(search.find({ key: 'a', timeStamp: 2020 }, commands, 0)).toBe('Add');
  });

  it('ignores non-text keys, empty collections and missing labels', () => {
    const search = createTypeahead<number>((id) => commands[id]);
    expect(search.find({ key: 'f', timeStamp: 0 }, [], 0)).toBeUndefined();
    expect(search.find({ key: 'Tab', timeStamp: 10 }, [1], 0)).toBeUndefined();
    expect(search.find({ key: 's', timeStamp: 30 }, [9, 1], undefined)).toBe(1);
    expect(search.find({ key: 'x', timeStamp: 60 }, [1], 0)).toBeUndefined();
  });

  it('keeps the first matching command when a longer prefix would also match its neighbour', () => {
    const search = createTypeahead<string>((label) => label);
    expect(search.find({ key: 's', timeStamp: 0 }, commands, 0)).toBe('Save');
    expect(search.find({ key: 'a', timeStamp: 20 }, commands, 1)).toBe('Save');
  });
});
