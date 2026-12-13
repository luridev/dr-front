import type { AriaAttributes } from 'vue';

export type DrButtonSize = 'small' | 'medium' | 'large';

export type DrFocusRing = 'outside' | 'inside';

export type ActionAria = {
  ariaLabel?: string | undefined;
  ariaControls?: string | undefined;
  ariaDescribedBy?: string | undefined;
  ariaPressed?: boolean | 'mixed' | undefined;
  ariaExpanded?: boolean | undefined;
  ariaHasPopup?: AriaAttributes['aria-haspopup'];
};
