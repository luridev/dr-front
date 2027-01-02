import { focusable, isFocusable } from 'tabbable';
import { computed, nextTick, onMounted, shallowRef, watch } from 'vue';
import { cellSelector, gridSelector } from '@/collections/components/DrGridList/composables/useGridActions/config';
import { ensureOptionVisible } from '@/collections/lib/ensureOptionVisible/ensureOptionVisible';
import { isComposingKey } from '@/keyboard/lib/isComposingKey/isComposingKey';
import type { Ref } from 'vue';

export function useGridActions(list: Readonly<Ref<HTMLElement | null>>, virtual: () => boolean) {
  const action = shallowRef<HTMLElement>();
  const interacting = computed(() => action.value != null);
  const actionClicks = new WeakSet<Event>();
  let trigger: HTMLElement | undefined;
  let offset = 0;

  // A nested grid is one action here. Its own controls belong to that grid.
  function owns(node: Element) {
    return node.parentElement?.closest(gridSelector) === list.value;
  }

  function target(event: Event) {
    const node = event.target;

    if (!(node instanceof Element) || node === list.value) {
      return;
    }

    if (node.closest(gridSelector) !== list.value) {
      return event.composedPath().find((part): part is HTMLElement =>
        part instanceof HTMLElement && part.matches(gridSelector) && owns(part));
    }

    const cell = node.closest(cellSelector);

    if (cell == null) {
      return;
    }

    for (const part of event.composedPath()) {
      if (part === cell) {
        break;
      }

      if (part instanceof HTMLLabelElement && part.control != null && cell.contains(part.control)) {
        return part.control;
      }

      if (part instanceof HTMLElement && (part.matches(':disabled') || isFocusable(part, { displayCheck: 'none' }))) {
        return part;
      }
    }

    return undefined;
  }

  function isAction(event: Event) {
    return actionClicks.has(event) || target(event) != null;
  }

  function available(cell: Element) {
    return focusable(cell).filter((node) =>
      node instanceof HTMLElement && owns(node) && node.getAttribute('aria-disabled') !== 'true');
  }

  function enter(event: KeyboardEvent, id: string | undefined) {
    const root = list.value;

    if (root == null || (event.key !== 'F2' && event.key !== 'ArrowRight')) {
      return false;
    }

    const cell = id == null ? null : root.ownerDocument.getElementById(id);
    const control = cell?.matches(cellSelector) === true && owns(cell) ? available(cell)[0] : undefined;

    if (control != null) {
      event.preventDefault();
      control.focus();
    }

    return true;
  }

  function leave() {
    const owner = virtual() ? trigger : list.value;

    owner?.focus({ preventScroll: true });
    action.value = undefined;

    if (virtual()) {
      void nextTick(() => {
        ensureOptionVisible(list.value, owner?.getAttribute('aria-activedescendant') ?? undefined);
      });
    }
  }

  function handleActionKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || isComposingKey(event)) {
      return false;
    }

    const control = target(event);
    const cell = control?.closest(cellSelector);

    if (control == null || cell == null) {
      return false;
    }

    // Only the nested root can hand Tab and Escape back to this level.
    const tab = event.key === 'Tab';

    if (control.matches(gridSelector) && (event.target !== control || (!tab && event.key !== 'Escape'))) {
      return false;
    }

    if (event.key === 'Escape' || event.key === 'F2') {
      event.preventDefault();
      event.stopPropagation();
      leave();

      return false;
    }

    if (event.altKey || event.ctrlKey || event.metaKey) {
      return false;
    }

    if (!tab) {
      // Editors and other widgets use their own arrow keys.
      if (event.shiftKey || !control.matches('button, a[href]')) {
        return false;
      }

      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        leave();

        return true;
      }

      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
        return false;
      }
    }

    const controls = available(cell);
    const back = tab ? event.shiftKey : event.key === 'ArrowLeft';
    const next = controls[controls.indexOf(control) + (back ? -1 : 1)];
    event.preventDefault();

    if (next != null) {
      next.focus();
    } else if (tab || back) {
      leave();
    }

    return false;
  }

  function contentTop(root: HTMLElement, node: HTMLElement) {
    // Both elements scroll together, even when CSS zoom makes scrollTop lose a fraction of a pixel.
    const firstSection = root.firstElementChild ?? root;

    return node.getBoundingClientRect().top - firstSection.getBoundingClientRect().top;
  }

  function handleFocusin(event: FocusEvent) {
    action.value = target(event);

    if (action.value != null && list.value != null) {
      offset = contentTop(list.value, action.value);
    }
  }

  function handleClickCapture(event: MouseEvent) {
    const control = target(event);

    if (control == null) {
      return;
    }

    // Opening a dialog can make the control inert before the click bubbles to the row.
    actionClicks.add(event);

    if (!control.matches(gridSelector) && !control.matches(':focus') && isFocusable(control)) {
      control.focus({ preventScroll: true });
    }
  }

  function checkFocus(changed: boolean) {
    const root = list.value;
    const node = action.value;

    if (root == null || node == null || root.closest('[inert]') != null) {
      return;
    }

    const { activeElement, body } = root.ownerDocument;

    if (!node.contains(activeElement) && activeElement !== body) {
      action.value = undefined;

      return;
    }

    if (!root.contains(node) || !isFocusable(node) || node.getAttribute('aria-disabled') === 'true') {
      leave();

      return;
    }

    // A keyed move can detach the control. Measure before focusin resets the offset.
    const next = contentTop(root, node);
    const moved = Math.abs(next - offset) > 0.5;

    if (activeElement === body) {
      if (changed) {
        node.focus({ preventScroll: true });
      } else {
        action.value = undefined;
      }
    }

    // A manual scroll leaves the position in the content unchanged.
    if (changed && moved) {
      ensureOptionVisible(root, node);
    }

    offset = next;
  }

  function handleFocusout() {
    void nextTick(() => {
      checkFocus(false);
    });
  }

  onMounted(() => {
    const owner = list.value?.ownerDocument.activeElement;

    if (virtual() && owner instanceof HTMLElement) {
      trigger = owner;
    }
  });

  watch(interacting, (inside, _, cleanup) => {
    const root = list.value;

    if (!inside || root == null) {
      return;
    }

    const observer = new MutationObserver(() => {
      checkFocus(true);
    });

    observer.observe(root, {
      subtree: true,
      childList: true,
      attributeFilter: ['class', 'style', 'hidden', 'inert', 'disabled', 'tabindex', 'href', 'aria-disabled', 'contenteditable'],
    });

    cleanup(() => {
      observer.disconnect();
    });
  }, { flush: 'sync' });

  return {
    interacting,
    enter,
    leave,
    isAction,
    handleActionKeydown,
    handleFocusin,
    handleFocusout,
    handleClickCapture,
  };
}
