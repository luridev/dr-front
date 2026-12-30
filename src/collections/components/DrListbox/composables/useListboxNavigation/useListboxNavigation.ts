import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { typeaheadInterval } from '@/collections/components/DrListbox/composables/useListboxNavigation/config';
import { ensureOptionVisible, getOptionScrollDelta } from '@/collections/lib/ensureOptionVisible/ensureOptionVisible';
import { isComposingKey } from '@/overlays/lib/isComposingKey/isComposingKey';
import type { ListboxNavigationOptions } from '@/collections/components/DrListbox/composables/useListboxNavigation/types';
import type { DrDropdownConnection } from '@/overlays/components/DrDropdown/types';

export function useListboxNavigation<T>({ list, rows, connection, choose }: ListboxNavigationOptions<T>) {
  const virtual = computed(() => connection()?.focus === 'trigger');
  const activeId = ref<string>();
  const enabled = computed(() => rows.value.filter((row) => !row.disabled));
  const indices = computed(() => new Map(enabled.value.map((row, index) => [row.id, index])));
  const position = computed(() => activeId.value == null ? undefined : indices.value.get(activeId.value));
  let prefix = '';
  let lastKey = 0;
  let observer: ResizeObserver | undefined;

  function move(step: number, start: number | undefined) {
    const items = enabled.value;
    const index = start == null ? (step > 0 ? 0 : items.length - 1) : (start + step + items.length) % items.length;
    activeId.value = items[index]?.id;
  }

  function startAt(entry: DrDropdownConnection['initial']) {
    const items = enabled.value;
    const selected = items.findIndex((row) => row.selected);

    if (entry === 'next' || entry === 'previous') {
      move(entry === 'next' ? 1 : -1, selected < 0 ? undefined : selected);
    } else if (entry === 'last') {
      activeId.value = items.at(-1)?.id;
    } else {
      activeId.value = items[entry === 'selected' && selected >= 0 ? selected : 0]?.id;
    }
  }

  function ensureVisible() {
    ensureOptionVisible(list.value, activeId.value);
  }

  function hasFocus() {
    return virtual.value || list.value?.matches(':focus') === true;
  }

  function handleFocus() {
    if (connection() == null) {
      startAt('selected');
    }

    // A click can still activate its own row after the synchronous focus event.
    void nextTick(ensureVisible);
  }

  function findByPrefix(event: KeyboardEvent) {
    if (event.key.length !== 1 || enabled.value.length === 0) {
      return;
    }

    const key = event.key.toLocaleLowerCase();
    prefix = event.timeStamp - lastKey < typeaheadInterval && prefix !== key ? prefix + key : key;
    lastKey = event.timeStamp;
    const items = enabled.value;
    const start = (position.value ?? -1) + (prefix === key ? 1 : 0);

    for (let offset = 0; offset < items.length; offset += 1) {
      const row = items[(start + offset) % items.length];

      if (row != null) {
        const label = list.value?.ownerDocument.getElementById(row.id)?.textContent;

        if (label?.trimStart().toLocaleLowerCase().startsWith(prefix) === true) {
          activeId.value = row.id;
          event.preventDefault();
          void nextTick(ensureVisible);

          return;
        }
      }
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || isComposingKey(event) ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        move(event.key === 'ArrowDown' ? 1 : -1, position.value);
        break;
      case 'Home':
      case 'End':
        startAt(event.key === 'Home' ? 'first' : 'last');
        break;
      case 'Enter':
      case ' ':
        if (position.value != null && !event.repeat) {
          const row = enabled.value[position.value];

          if (row != null) {
            choose(row);
          }
        }

        break;
      default:
        findByPrefix(event);

        return;
    }

    prefix = '';
    event.preventDefault();
    void nextTick(ensureVisible);
  }

  function targetRow(event: MouseEvent) {
    const option = event.target instanceof Element ? event.target.closest('[role="option"]') : null;
    const index = option == null ? undefined : indices.value.get(option.id);

    return index == null ? undefined : enabled.value[index];
  }

  function handlePointermove(event: PointerEvent) {
    if (event.pointerType === 'mouse' && hasFocus()) {
      const row = targetRow(event);

      if (row != null) {
        activeId.value = row.id;
      }
    }
  }

  function handleClick(event: MouseEvent) {
    const row = targetRow(event);

    if (event.defaultPrevented || row == null) {
      return;
    }

    if (!virtual.value) {
      list.value?.focus({ preventScroll: true });
    }

    activeId.value = row.id;
    choose(row);
  }

  watch(connection, (link, _, cleanup) => {
    startAt(link?.initial ?? 'selected');

    if (link != null) {
      cleanup(link.register({ activeId: () => activeId.value, onKeydown: handleKeydown }));
    }
  }, { immediate: true });

  watch(rows, () => {
    const focused = hasFocus();

    // Check the old DOM before resetting the active row. Preserve a manual scroll away from it.
    if (focused && (activeId.value == null || getOptionScrollDelta(list.value, activeId.value) === 0)) {
      void nextTick(ensureVisible);
    }

    if (position.value == null || (connection() == null && !focused)) {
      startAt('selected');
    }
  });

  onMounted(() => {
    if (list.value != null) {
      observer = new ResizeObserver(ensureVisible);
      observer.observe(list.value);
      ensureVisible();
    }
  });

  onBeforeUnmount(() => observer?.disconnect());

  return { virtual, activeId, handleFocus, handleKeydown, handlePointermove, handleClick };
}
