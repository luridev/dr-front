import { onScopeDispose, readonly, ref, watch } from 'vue';
import { useFloatingOwner } from '@/overlays/composables/useFloatingOwner/useFloatingOwner';
import { useFloatingPanel } from '@/overlays/composables/useFloatingPanel/useFloatingPanel';
import type { UseDrSelectDesktopPopupParams } from '@/forms/components/DrSelect/composables/useDrSelectDesktopPopup/types';

export function useDrSelectDesktopPopup({ rootElement, popupElement, reference }: UseDrSelectDesktopPopupParams) {
  const isOpen = ref(false);
  const { ownerActive, portalTarget } = useFloatingOwner(rootElement);

  function close() {
    isOpen.value = false;
  }

  function open() {
    if (ownerActive.value) {
      isOpen.value = true;
    }
  }

  function contains(target: Node | null) {
    return rootElement.value?.contains(target) === true || popupElement.value?.contains(target) === true;
  }

  function handleDocumentPointerdown(event: PointerEvent) {
    if (event.target instanceof Node && !contains(event.target)) {
      close();
    }
  }

  watch(ownerActive, (active) => {
    if (!active) {
      close();
    }
  });

  watch(isOpen, (active, _, cleanup) => {
    const document = rootElement.value?.ownerDocument;

    if (active && document != null) {
      document.addEventListener('pointerdown', handleDocumentPointerdown);

      cleanup(() => {
        document.removeEventListener('pointerdown', handleDocumentPointerdown);
      });
    }
  }, { flush: 'sync' });

  const { floatingStyles, isPositioned } = useFloatingPanel({
    reference,
    panel: popupElement,
    open: isOpen,
    onHidden: close,
    applySize({ availableWidth, availableHeight, rects, elements }) {
      const width = Math.max(0, availableWidth);
      elements.floating.style.maxWidth = `min(40rem, ${width}px)`;
      elements.floating.style.minWidth = `${Math.min(rects.reference.width, width)}px`;
      elements.floating.style.setProperty('--dr-select-available-height', `${Math.max(0, availableHeight)}px`);
    },
  });

  onScopeDispose(close);

  return { isOpen: readonly(isOpen), ownerActive, portalTarget, floatingStyles, isPositioned, open, close };
}
