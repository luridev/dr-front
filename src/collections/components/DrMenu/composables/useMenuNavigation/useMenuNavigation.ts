import { nextTick, onBeforeUnmount, onBeforeUpdate, onMounted, ref, watch } from 'vue';
import { createTypeahead } from '@/collections/lib/createTypeahead/createTypeahead';
import { ensureOptionVisible, getOptionScrollDelta } from '@/collections/lib/ensureOptionVisible/ensureOptionVisible';
import { isComposingKey } from '@/keyboard/lib/isComposingKey/isComposingKey';
import type { Ref } from 'vue';
import type { DrMenuProps } from '@/collections/components/DrMenu/types';

export function useMenuNavigation(
  menu: Readonly<Ref<HTMLElement | null>>,
  props: Pick<DrMenuProps<unknown>, 'items' | 'connection'>,
) {
  const empty = ref(props.items.length === 0);
  const typeahead = createTypeahead<HTMLButtonElement>((button) => button.ariaLabel ?? button.textContent);
  let current: HTMLButtonElement | undefined;
  let observer: ResizeObserver | undefined;
  let preservedScrollTop: number | undefined;
  let pending = true;

  // A slot can render a separator, a command, or both. Only DrMenuItem owns a Tab stop.
  function commands(root: HTMLElement) {
    return Array.from(root.querySelectorAll<HTMLButtonElement>('[data-dr-menu-command]'));
  }

  function setCurrent(button: HTMLButtonElement | undefined) {
    if (current === button) {
      return;
    }

    if (current != null) {
      current.tabIndex = -1;
      current.removeAttribute('data-dr-dialog-initial-focus');
    }

    current = button;

    if (current != null) {
      current.tabIndex = 0;

      if (props.connection != null) {
        current.setAttribute('data-dr-dialog-initial-focus', '');
      }
    }
  }

  function ensureFocusedVisible() {
    const root = menu.value;

    if (root != null && root.ownerDocument.activeElement === current) {
      preservedScrollTop = undefined;
      ensureOptionVisible(root, current);
    }
  }

  function handleFocusin(event: FocusEvent) {
    if (event.target instanceof HTMLButtonElement && event.target.hasAttribute('data-dr-menu-command')) {
      setCurrent(event.target);
      ensureFocusedVisible();
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    const root = menu.value;

    if (root == null || event.defaultPrevented || isComposingKey(event)) {
      return;
    }

    // Native button activation handles Enter and Space. Tab and Escape belong to the dropdown.
    if (event.key === 'Enter' || event.key === ' ') {
      typeahead.reset();

      if (event.repeat) {
        event.preventDefault();
      }

      return;
    }

    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    const items = commands(root);
    const index = current == null ? -1 : items.indexOf(current);
    let target: HTMLButtonElement | undefined;

    switch (event.key) {
      case 'Home':
        target = items[0];
        break;
      case 'End':
        target = items.at(-1);
        break;
      case 'ArrowDown':
        target = items[index + 1] ?? items[0];
        break;
      case 'ArrowUp':
        target = items[index - 1] ?? items.at(-1);
        break;
      default:
        target = typeahead.find(event, items, index);

        break;
    }

    if (event.key.length !== 1) {
      typeahead.reset();
    }

    if (target != null) {
      event.preventDefault();

      if (target === current) {
        ensureFocusedVisible();
      } else {
        target.focus({ preventScroll: true });
      }
    }
  }

  watch(() => props.connection, (link, _, cleanup) => {
    if (link != null) {
      cleanup(link.register({}));
    }
  }, { immediate: true });

  function scheduleUpdate() {
    const root = menu.value;

    if (pending || root == null) {
      return;
    }

    // Take one snapshot before Vue moves keyed nodes or replaces conditional slot content.
    pending = true;
    const focused = root.contains(root.ownerDocument.activeElement);
    // A divider or a wrapped label can move the command without changing its index.
    const visible = focused && getOptionScrollDelta(root, current) === 0;
    const index = current == null ? 0 : commands(root).indexOf(current);

    void nextTick(() => {
      sync(index);

      if (!focused || menu.value !== root) {
        return;
      }

      const { activeElement, body } = root.ownerDocument;

      if (activeElement === body || activeElement === root) {
        (current ?? root).focus({ preventScroll: true });
      } else if (visible) {
        ensureFocusedVisible();
      } else if (activeElement === current) {
        // A label can also resize the popup. Preserve the same scroll in the later resize callback.
        preservedScrollTop = root.scrollTop;
      }
    });
  }

  function sync(previousIndex?: number) {
    pending = false;
    const root = menu.value;

    if (root == null) {
      return;
    }

    const items = commands(root);
    const link = props.connection;
    const initial = previousIndex == null;

    if (items.length === 0 && (initial || !empty.value)) {
      link?.close();
    }

    empty.value = items.length === 0;

    // Keyed moves retain the button but can detach it from the document and blur it.
    if (current == null || !items.includes(current)) {
      const index = initial ? (link?.initial === 'last' ? items.length - 1 : 0) : previousIndex;
      setCurrent(items[index] ?? items.at(-1));
    }
  }

  onMounted(() => {
    sync();

    if (menu.value != null) {
      observer = new ResizeObserver(() => {
        if (menu.value?.scrollTop !== preservedScrollTop) {
          ensureFocusedVisible();
        }
      });

      observer.observe(menu.value);
    }
  });

  onBeforeUnmount(() => observer?.disconnect());
  onBeforeUpdate(scheduleUpdate);

  return { empty, scheduleUpdate, handleFocusin, handleKeydown };
}
