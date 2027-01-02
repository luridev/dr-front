import { computed, inject, nextTick, onBeforeUnmount, onMounted, onUpdated, provide, ref, shallowRef, useId, watch } from 'vue';
import { createDropdownConnection } from '@/overlays/components/DrDropdown/lib/createDropdownConnection/createDropdownConnection';
import { useFloatingOwner } from '@/overlays/composables/useFloatingOwner/useFloatingOwner';
import { useOverlay } from '@/overlays/composables/useOverlay/useOverlay';
import { dropdownCloseOnBackdropKey } from '@/overlays/keys';
import { canReturnFocus } from '@/overlays/lib/dialogFocus/dialogFocus';
import { getDocumentModality } from '@/overlays/lib/documentModality/documentModality';
import type { Ref } from 'vue';
import type { DrDropdownConnection, DrDropdownProps, DropdownSession } from '@/overlays/components/DrDropdown/types';

export function useDrDropdown(
  props: DrDropdownProps,
  trigger: Readonly<Ref<HTMLElement | null>>,
  emit: (event: 'update:open', value: boolean) => void,
) {
  const closeOnBackdrop = inject(dropdownCloseOnBackdropKey, true);
  provide(dropdownCloseOnBackdropKey, true);

  const id = useId();
  const dialogId = `${id}-dialog`;
  const popup = computed(() => props.popup ?? 'dialog');
  const combo = computed(() => popup.value === 'listbox' || popup.value === 'grid' ? props.combobox : undefined);
  const anchor = computed(() => props.anchor === undefined ? trigger.value : props.anchor);
  const { ownerActive, portalTarget } = useFloatingOwner(trigger);
  const overlay = useOverlay();
  const mounted = ref(false);
  const narrow = ref(false);
  const session = shallowRef<DropdownSession>();
  const layer = computed(() => session.value?.modal?.layer);

  const suspended = computed(() => {
    const current = session.value;

    return current != null && getDocumentModality(current.trigger.ownerDocument).hasTopDescendant(current.token);
  });

  const modal = computed(() => session.value == null
    ? narrow.value && overlay.canOpenModal.value
    : layer.value != null);

  const localOpen = ref(false);
  const requested = computed(() => props.open ?? localOpen.value);
  const invalidated = ref(false);
  let initial: DrDropdownConnection['initial'] | undefined;
  let restoreFocus = true;
  let returnTarget: HTMLElement | undefined;
  let pending: boolean | undefined;

  watch([mounted, () => props.modalBelow], ([ready, width], _, cleanup) => {
    if (!ready || width == null) {
      narrow.value = false;

      return;
    }

    const media = window.matchMedia(`(width <= ${width}px)`);

    const update = () => {
      narrow.value = media.matches;
    };

    update();
    media.addEventListener('change', update);

    cleanup(() => {
      media.removeEventListener('change', update);
    });
  });

  function focus(options?: FocusOptions) {
    if (trigger.value?.isConnected === true) {
      trigger.value.focus(options);
    }
  }

  function request(value: boolean) {
    if (value === (pending ?? requested.value)) {
      return;
    }

    pending = value;

    if (props.open === undefined) {
      localOpen.value = value;
    }

    emit('update:open', value);

    // Rejected requests must not influence the next external transition.
    void nextTick(() => {
      pending = undefined;
      initial = undefined;
      restoreFocus = true;
    });
  }

  // A second host can own an independent modal while the document blocks floating panels.
  function canStart() {
    return ownerActive.value || (narrow.value && overlay.isModalAvailable() && trigger.value?.closest('[inert]') == null);
  }

  function openAt(entry: DrDropdownConnection['initial']) {
    // A same-tick show() can cancel a close while the top modal still blocks its own trigger.
    const active = layer.value == null ? canStart() : overlay.isTop(layer.value.token);

    if (props.disabled === true || trigger.value?.matches(':disabled') === true || !overlay.isActive.value || !active) {
      return false;
    }

    initial = entry;
    invalidated.value = false;
    request(true);

    return true;
  }

  function show() {
    openAt(popup.value === 'menu' ? 'first' : 'selected');
  }

  function close() {
    request(false);
  }

  function leave() {
    // Removing a focused trigger can fire focusout after Vue clears its ref. Let invalidation handle returnFocus.
    if (session.value?.trigger === trigger.value && !suspended.value) {
      restoreFocus = false;
      close();
    }
  }

  function finish(restore: boolean) {
    const current = session.value;

    if (current == null) {
      return;
    }

    returnTarget = restore ? current.trigger : undefined;
    session.value = undefined;
    // The post-flush watcher handles both presentations. Skip the trap's delayed return.
    current.modal?.close(false);
  }

  // A refused close can keep a valid panel open, never a layer without an owner.
  function invalidate(returnToOwner = false) {
    invalidated.value = true;
    finish(returnToOwner && restoreFocus);
    close();
  }

  function start(element: HTMLElement, reference: HTMLElement) {
    const handle = narrow.value && overlay.isModalAvailable()
      ? overlay.open({
          opener: element,
          closeOnBackdrop,
          onRequestClose: close,
          onClose() {
            if (session.value?.modal != null) {
              invalidate();
            }
          },
        })
      : undefined;

    const link = createDropdownConnection({
      id: `${id}-popup`,
      popup: popup.value,
      initial: initial ?? (popup.value === 'menu' ? 'first' : 'selected'),
      focus: combo.value != null && handle == null ? 'trigger' : 'panel',
      close() {
        if (session.value?.connection === link.connection) {
          close();
        }
      },
    });

    session.value = {
      ...link,
      token: handle?.layer.token ?? Symbol(),
      trigger: element,
      selectOnly: combo.value === 'select-only',
      anchor: reference,
      direction: getComputedStyle(reference).direction === 'rtl' ? 'rtl' : 'ltr',
      modal: handle,
    };

    if (link.connection.focus === 'trigger') {
      focus({ preventScroll: true });
    }
  }

  watch([popup, combo], () => {
    if (session.value != null) {
      invalidate();
    }
  });

  // Drop the slot before a newly selected value can re-render the outgoing collection.
  watch(requested, (open) => {
    if (!open) {
      invalidated.value = false;
      finish(restoreFocus);
    }
  });

  watch(
    [mounted, requested, invalidated, trigger, anchor, () => props.disabled, ownerActive, overlay.isActive, suspended],
    ([ready, open, stale, element, reference, disabled, active, live, covered]) => {
      if (!ready) {
        return;
      }

      if (!open || stale) {
        // Child modals have released inert, but the consumer's await nextTick() has not resumed yet.
        const target = returnTarget;
        returnTarget = undefined;

        if (target != null && active && live && (target === element || props.returnFocus != null)) {
          const document = target.ownerDocument;
          const destination = getDocumentModality(document).resolveReturnFocus(target, props.returnFocus);

          if (canReturnFocus(document, destination)) {
            destination.focus({ preventScroll: true });
          }
        }

        return;
      }

      const current = session.value;

      if (!live || (current == null ? !canStart() : !active && !covered && current.modal == null)) {
        invalidate();

        return;
      }

      if (current != null && (current.trigger !== element || current.anchor !== reference)) {
        invalidate(props.returnFocus != null);

        return;
      }

      if (disabled === true || element?.matches(':disabled') === true) {
        invalidate(true);

        return;
      }

      if (current == null && element?.isConnected === true && reference?.isConnected === true) {
        start(element, reference);
      }
    },
    { flush: 'post' },
  );

  function checkDisabled() {
    if (session.value?.trigger.matches(':disabled') === true) {
      invalidate(true);
    }
  }

  // Check slot updates in Vue's flush, before a consumer awaiting nextTick resumes.
  onUpdated(checkDisabled);

  watch(session, (current, _, cleanup) => {
    if (current == null) {
      return;
    }

    // Native controls and ancestor fieldsets can also change without rendering the Dropdown.
    const observer = new MutationObserver(checkDisabled);
    const options = { attributeFilter: ['disabled'] };
    observer.observe(current.trigger, options);

    // Inherited disabled changes :disabled without changing the trigger's own attribute.
    let fieldset = current.trigger.closest('fieldset');

    while (fieldset != null) {
      observer.observe(fieldset, options);
      fieldset = fieldset.parentElement?.closest('fieldset') ?? null;
    }

    cleanup(() => {
      observer.disconnect();
    });
  });

  onMounted(async () => {
    // Let an ancestor DrModalHost attach its portal before choosing the initial presentation.
    await nextTick();
    mounted.value = true;
  });

  onBeforeUnmount(() => {
    mounted.value = false;
    finish(false);
  });

  return {
    popup,
    combo,
    session,
    suspended,
    modal,
    layer,
    dialogId,
    overlay,
    portalTarget,
    openAt,
    show,
    close,
    leave,
    focus,
    invalidate,
  };
}
