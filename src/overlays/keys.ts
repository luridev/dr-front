import type { ComputedRef, InjectionKey } from 'vue';
import type { createOverlayContext } from '@/overlays/lib/overlayContext/overlayContext';

export const drOverlayKey: InjectionKey<ReturnType<typeof createOverlayContext>> = Symbol('DrModalHost');
export const layerAncestorsKey: InjectionKey<ComputedRef<ReadonlyArray<symbol>>> = Symbol('DrLayerAncestors');

export const dropdownCloseOnBackdropKey: InjectionKey<boolean> = Symbol('DrDropdownCloseOnBackdrop');
