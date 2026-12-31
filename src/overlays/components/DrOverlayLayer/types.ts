import type { DrOverlayLayer, OverlayReturnFocus } from '@/overlays/types';

export type DrOverlayLayerProps = {
  layer: DrOverlayLayer;
  isTopLayer: boolean;
  order: number;
  returnFocus?: OverlayReturnFocus | undefined;
};
