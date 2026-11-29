import type { ComputedRef, Ref } from 'vue';
import type { ModalReadiness, OverlayHandle, OverlayOptions } from '@/overlays/types';

export type UseOverlay = {
  isActive: Readonly<Ref<boolean>>;
  canOpenModal: ComputedRef<boolean>;
  getModalReadiness: () => ModalReadiness;
  isModalAvailable: () => boolean;
  portalTarget: ComputedRef<HTMLElement | null>;
  isTop: (token: symbol) => boolean;
  order: (token: symbol) => number;
  open: (options: OverlayOptions) => OverlayHandle | undefined;
};
