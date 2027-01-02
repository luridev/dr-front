import { computed, watch } from 'vue';
import { isComposingKey } from '@/keyboard/lib/isComposingKey/isComposingKey';
import type { Ref } from 'vue';
import type { useDrDropdown } from '@/overlays/components/DrDropdown/composables/useDrDropdown/useDrDropdown';
import type { DrDropdownConnection, DropdownTrigger, TriggerRefValue } from '@/overlays/components/DrDropdown/types';

export function useDropdownTrigger(
  source: Ref<TriggerRefValue>,
  trigger: Readonly<Ref<HTMLElement | null>>,
  dropdown: ReturnType<typeof useDrDropdown>,
) {
  const { popup, combo, session, modal, dialogId, show, close, leave, openAt } = dropdown;
  let composing = false;

  function bind(target: TriggerRefValue) {
    source.value = target;
  }

  function handleMousedown(event: MouseEvent) {
    // Keep the trigger focused until click toggles the popup. A blur would close it first.
    if (event.button === 0 && combo.value === 'select-only' && session.value?.connection.focus === 'trigger') {
      event.preventDefault();
    }
  }

  function handleClick(event: MouseEvent) {
    if (event.defaultPrevented || combo.value === 'editable') {
      return;
    }

    if (session.value == null) {
      show();
    } else {
      close();
    }
  }

  function entryKey(key: string): DrDropdownConnection['initial'] | undefined {
    const menu = popup.value === 'menu';

    switch (key) {
      case 'ArrowDown':
        return menu ? 'first' : 'next';
      case 'ArrowUp':
        return menu ? 'last' : 'previous';
      case 'Home':
        return menu ? undefined : 'first';
      case 'End':
        return menu ? undefined : 'last';
      default:
        return undefined;
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || isComposingKey(event)) {
      return;
    }

    if (composing) {
      if (event.key === 'Escape') {
        event.stopPropagation();
      }

      return;
    }

    // A held Enter can click the trigger again after confirmation. A custom editor may have no combobox mode.
    if (event.key === 'Enter' && event.repeat && combo.value !== 'editable' &&
      trigger.value?.matches(':read-write') !== true) {
      event.preventDefault();

      return;
    }

    const current = session.value;

    if (event.key === 'Escape' && current != null) {
      event.preventDefault();
      event.stopPropagation();
      close();

      return;
    }

    if (event.key === 'Tab') {
      leave();

      return;
    }

    const gridAction = current?.connection.popup === 'grid' && event.key === 'F2';

    if (popup.value === 'dialog' || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      (combo.value === 'editable' && !gridAction && !['ArrowUp', 'ArrowDown', 'Enter'].includes(event.key))) {
      return;
    }

    if (current != null) {
      if (current.connection.focus === 'trigger') {
        current.navigation.value?.onKeydown?.(event);
      }

      return;
    }

    const entry = entryKey(event.key);

    if (entry != null && openAt(entry)) {
      event.preventDefault();
    }
  }

  const handlers = {
    ref: bind,
    onClick: handleClick,
    onKeydown: handleKeydown,
    onCompositionstart() {
      composing = true;
    },
    onCompositionend() {
      composing = false;
    },
  };

  watch(trigger, () => {
    composing = false;
  });

  return computed<DropdownTrigger>(() => {
    const current = session.value;
    const dialog = modal.value || popup.value === 'dialog';
    const list = dialog ? undefined : current?.navigation.value;
    const controls = dialog ? dialogId : list == null ? undefined : current?.connection.id;

    const aria: DropdownTrigger['native']['aria'] = {
      role: combo.value == null ? undefined : 'combobox',
      ariaHasPopup: modal.value ? 'dialog' : popup.value,
      ariaExpanded: current != null,
      ariaControls: current == null ? undefined : controls,
      ariaActiveDescendant: current?.connection.focus === 'trigger' ? list?.activeId?.() : undefined,
      ariaAutocomplete: combo.value === 'editable' && !dialog ? 'list' : undefined,
    };

    return {
      open: current != null,
      modal: modal.value,
      show,
      close,
      native: { ...handlers, aria },
      dom: {
        ...handlers,
        onMousedown: handleMousedown,
        role: aria.role,
        'aria-haspopup': aria.ariaHasPopup,
        'aria-expanded': aria.ariaExpanded,
        'aria-controls': aria.ariaControls,
        'aria-activedescendant': aria.ariaActiveDescendant,
        'aria-autocomplete': aria.ariaAutocomplete,
      },
    };
  });
}
