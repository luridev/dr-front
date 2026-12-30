import type { Placement, SizeOptions } from '@floating-ui/vue';
import type { Ref } from 'vue';

export type FloatingPanelParams = {
  reference: Readonly<Ref<HTMLElement | null>>;
  panel: Readonly<Ref<HTMLElement | null>>;
  open: Readonly<Ref<boolean>>;
  placement?: () => Placement;
  applySize: NonNullable<SizeOptions['apply']>;
  onHidden: () => void;
};
