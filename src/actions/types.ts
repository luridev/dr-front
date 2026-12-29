import type { AriaAttributes } from 'vue';

export type DrButtonSize = 'small' | 'medium' | 'large';

export type DrFocusRing = 'outside' | 'inside';

export type ButtonEmits = {
  click: [event: MouseEvent];
  pointerdown: [event: PointerEvent];
  keydown: [event: KeyboardEvent];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
};

export type ButtonExposed = {
  readonly element: HTMLButtonElement | null;
  focus(options?: FocusOptions): void;
};

export type ActionAria = {
  ariaLabel?: string | undefined;
  ariaControls?: string | undefined;
  ariaDescribedBy?: string | undefined;
  ariaPressed?: boolean | 'mixed' | undefined;
  ariaExpanded?: boolean | undefined;
  ariaHasPopup?: AriaAttributes['aria-haspopup'];
};
