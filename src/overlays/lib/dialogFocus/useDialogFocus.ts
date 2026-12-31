import { createFocusTrap } from 'focus-trap';
import { isFocusable } from 'tabbable';
import { nextTick, onBeforeUnmount, watch } from 'vue';
import { canReturnFocus } from '@/overlays/lib/dialogFocus/dialogFocus';
import type { FocusTrap } from 'focus-trap';
import type { DialogFocusSetup } from '@/overlays/lib/dialogFocus/types';

const stacks = new WeakMap<Document, Array<FocusTrap>>();

export function useDialogFocus(context: DialogFocusSetup) {
  let trap: FocusTrap | undefined;
  let disposed = false;

  watch([context.root, context.active], async ([root, active]) => {
    await nextTick();

    if (disposed || root == null || root !== context.root.value || active !== context.active.value) {
      return;
    }

    if (!active) {
      await nextTick();

      if (!context.active.value && trap?.paused === false) {
        trap.pause();
      }

      return;
    }

    if (trap == null) {
      const document = root.ownerDocument;
      let stack = stacks.get(document);

      if (stack == null) {
        stack = [];
        stacks.set(document, stack);
      }

      let resuming = false;

      trap = createFocusTrap(root, {
        document,
        trapStack: stack,
        isKeyForward: (event) => !event.shiftKey && isDialogTab(event),
        isKeyBackward: (event) => event.shiftKey && isDialogTab(event),
        escapeDeactivates: false,
        allowOutsideClick: true,
        preventScroll: true,
        delayInitialFocus: false,
        onUnpause() {
          resuming = true;
        },
        onPostUnpause() {
          resuming = false;
        },
        initialFocus: () => {
          // Reapplying initial focus would dismiss the floating panel before the child can return to its opener.
          if (resuming && context.floatingTarget?.value?.firstElementChild != null) {
            return false;
          }

          const target = context.initialFocus?.(root);
          const elementType = document.defaultView?.HTMLElement;

          if (elementType != null && target instanceof elementType && root.contains(target) && isFocusable(target)) {
            return target;
          }

          const marked = root.querySelectorAll<HTMLElement>('[data-dr-dialog-initial-focus], [autofocus]');

          return Array.from(marked).find((element) => isFocusable(element)) ?? context.defaultFocus?.() ?? root;
        },
        fallbackFocus: root,
        setReturnFocus(previous) {
          if (context.returnFocus == null) {
            return previous;
          }

          const target = context.returnFocus();

          return canReturnFocus(document, target) ? target : false;
        },
      });

      trap.activate();
    } else if (trap.paused) {
      trap.unpause();
    }
  }, { flush: 'post', immediate: true });

  function isDialogTab(event: KeyboardEvent) {
    // Let composites cycle between their own controls before trapping Tab at the dialog edge.
    if (event.key !== 'Tab' || (event.target instanceof Element && event.target.closest('[data-dr-managed-tab]') != null)) {
      return false;
    }

    const target = context.floatingTarget?.value;

    return target == null || !event.composedPath().includes(target);
  }

  onBeforeUnmount(() => {
    disposed = true;
    trap?.deactivate();
  });
}
