import { autoUpdate, flip, hide, offset, shift, size, useFloating } from '@floating-ui/vue';
import { watch } from 'vue';
import { floatingGap, viewportPadding } from '@/overlays/composables/useFloatingPanel/config';
import type { FloatingPanelParams } from '@/overlays/composables/useFloatingPanel/types';

export function useFloatingPanel({ reference, panel, open, placement, applySize, onHidden }: FloatingPanelParams) {
  const overflow = { padding: viewportPadding, boundary: [], rootBoundary: 'viewport' as const };

  const position = useFloating(reference, panel, {
    open,
    strategy: 'fixed',
    placement: placement ?? 'bottom-start',
    middleware: [
      offset(floatingGap),
      flip({ ...overflow, crossAxis: false, flipAlignment: false }),
      shift(overflow),
      size({ ...overflow, apply: applySize }),
      hide(),
    ],
    whileElementsMounted: autoUpdate,
  });

  watch(() => position.middlewareData.value.hide?.referenceHidden, (hidden) => {
    if (hidden === true && open.value) {
      onHidden();
    }
  });

  return position;
}
