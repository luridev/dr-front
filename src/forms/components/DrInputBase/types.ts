import type { AriaAttributes, HTMLAttributes, Slot } from 'vue';

export type DrInputAria = {
  ariaInvalid?: boolean | undefined;
  role?: string | undefined;
  ariaValueMin?: number | undefined;
  ariaValueMax?: number | undefined;
  ariaValueNow?: number | undefined;
  ariaValueText?: string | undefined;
  ariaLabel?: string | undefined;
  ariaLabelledBy?: string | undefined;
  ariaDescribedBy?: string | undefined;
  ariaControls?: string | undefined;
  clearButtonAriaLabel?: string | undefined;
};

export type DrInputBaseAria = DrInputAria & {
  ariaExpanded?: boolean | undefined;
  ariaHasPopup?: AriaAttributes['aria-haspopup'];
  ariaActiveDescendant?: string | undefined;
  ariaAutocomplete?: AriaAttributes['aria-autocomplete'];
};

export type DrInputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';

export type DrInputBaseProps = {
  id?: string | undefined;
  disabled?: boolean;
  type?: DrInputType | undefined;
  clearable?: boolean;
  readonly?: boolean;
  placeholder?: string | undefined;
  maxLength?: number | undefined;
  autocomplete?: 'on' | 'off' | (string & {}) | undefined;
  inputMode?: HTMLAttributes['inputmode'];
  enterKeyHint?: HTMLAttributes['enterkeyhint'];
  spellCheck?: HTMLAttributes['spellcheck'];
  autoCapitalize?: HTMLAttributes['autocapitalize'];
  autoCorrect?: HTMLAttributes['autocorrect'];
  aria?: DrInputBaseAria | undefined;
};

export type DrInputBaseSlots = {
  start?: Slot<{ inputId: string }>;
  end?: Slot<{ inputId: string }>;
};

export type DrInputBaseEmits = {
  click: [event: MouseEvent];
  pointerdown: [event: PointerEvent];
  input: [event: InputEvent];
  compositionstart: [event: CompositionEvent];
  compositionend: [event: CompositionEvent];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
  limitExceeded: [maxLength: number];
  keydown: [event: KeyboardEvent];
  wheel: [event: WheelEvent];
};

export type DrInputBaseExposed = {
  readonly element: HTMLInputElement | null;
  focus(options?: FocusOptions): void;
  setCaretToEnd(): void;
};
