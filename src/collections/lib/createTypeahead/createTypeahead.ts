import { typeaheadInterval } from '@/collections/lib/createTypeahead/config';

export function createTypeahead<T>(label: (item: T) => string | null | undefined) {
  let prefix = '';
  let lastKey = 0;

  function find(event: Pick<KeyboardEvent, 'key' | 'timeStamp'>, items: ReadonlyArray<T>, position: number | undefined) {
    if (event.key.length !== 1 || items.length === 0) {
      return;
    }

    const key = event.key.toLocaleLowerCase();
    prefix = event.timeStamp - lastKey < typeaheadInterval && prefix !== key ? prefix + key : key;
    lastKey = event.timeStamp;
    // A repeated initial cycles through matches. More letters refine the current match.
    const start = position == null ? 0 : position + (prefix === key ? 1 : 0);

    for (let offset = 0; offset < items.length; offset += 1) {
      const item = items[(start + offset) % items.length];

      if (item != null && label(item)?.trimStart().toLocaleLowerCase().startsWith(prefix) === true) {
        return item;
      }
    }

    return undefined;
  }

  function reset() {
    prefix = '';
  }

  return { find, reset };
}
