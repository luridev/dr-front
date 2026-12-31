import type { DrConfigContext } from '@/configuration/types';
import type { DrComponentDefinition } from '@/dynamicComponents/types';
import type { DrToastService } from '@/feedback/toasts/types';

export type ModalReadiness = 'missing' | 'pending' | 'invalid' | 'ready';

export type OverlayReturnFocus = (opener: HTMLElement | null) => HTMLElement | null;

export type OverlayContextSnapshot = {
  ancestors?: ReadonlyArray<symbol>;
  config: DrConfigContext;
  toast: DrToastService | undefined;
};

export type OverlayHandle = {
  layer: DrOverlayLayer;
  close: (restoreFocus?: boolean) => void;
};

export type OverlayOptions = {
  opener?: HTMLElement | null;
  content?: DrComponentDefinition;
  closeOnBackdrop?: boolean;
  onRequestClose?: () => void;
  onClose?: () => void;
};

export type DrOverlayLayer = {
  uid: number;
  token: symbol;
  document: Document;
  context: OverlayContextSnapshot;
  content?: DrComponentDefinition;
  closeOnBackdrop: boolean;
  requestClose: () => void;
  close: (restoreFocus?: boolean) => void;
};
