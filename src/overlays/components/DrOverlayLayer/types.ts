import type { DrOverlayLayer } from '@/overlays/types';

export type DrOverlayLayerProps = {
  layer: DrOverlayLayer;
  isTopLayer: boolean;
  order: number;
  returnFocus?: ((opener: HTMLElement | null) => HTMLElement | null) | undefined;
};
