import type { ComponentPublicInstance, Ref } from 'vue';
import type { OverlayHandle, OverlayReturnFocus } from '@/overlays/types';

type Popup = 'dialog' | 'menu' | 'listbox' | 'grid';

type TriggerEvents = {
  ref: (target: TriggerRefValue) => void;
  onClick: (event: MouseEvent) => void;
  onKeydown: (event: KeyboardEvent) => void;
  onCompositionstart: () => void;
  onCompositionend: () => void;
};

type TriggerAria = {
  role: 'combobox' | undefined;
  ariaExpanded: boolean;
  ariaHasPopup: Popup;
  ariaControls: string | undefined;
  ariaActiveDescendant: string | undefined;
  ariaAutocomplete: 'list' | undefined;
};

export type DrDropdownProps = {
  title?: string | undefined;
  open?: boolean | undefined;
  disabled?: boolean;
  returnFocus?: OverlayReturnFocus | undefined;
  popup?: Popup | undefined;
  combobox?: 'editable' | 'select-only' | undefined;
  anchor?: HTMLElement | null | undefined;
  width?: 'anchor' | 'content' | number;
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end' | 'bottom' | 'top';
  modalBelow?: number | undefined;
};

export type DrDropdownEmits = {
  'update:open': [open: boolean];
};

export type DrDropdownExposed = {
  show(): void;
  close(): void;
  focus(options?: FocusOptions): void;
};

export type DropdownNavigation = {
  activeId?: () => string | undefined;
  onKeydown?: (event: KeyboardEvent) => void;
};

export type DrDropdownConnection = {
  readonly id: string;
  readonly popup: Popup;
  readonly initial: 'selected' | 'first' | 'last' | 'next' | 'previous';
  readonly focus: 'panel' | 'trigger';
  register(navigation: DropdownNavigation): () => void;
  close(): void;
};

export type TriggerRefValue = Element | ComponentPublicInstance | null;

export type DropdownTrigger = Pick<DrDropdownExposed, 'show' | 'close'> & {
  open: boolean;
  modal: boolean;
  native: TriggerEvents & { aria: TriggerAria };
  dom: TriggerEvents & {
    onMousedown: (event: MouseEvent) => void;
    role: 'combobox' | undefined;
    'aria-expanded': boolean;
    'aria-haspopup': Popup;
    'aria-controls': string | undefined;
    'aria-activedescendant': string | undefined;
    'aria-autocomplete': 'list' | undefined;
  };
};

export type DrDropdownSlots = {
  trigger: (props: DropdownTrigger) => unknown;
  default: (props: { connection: DrDropdownConnection; modal: boolean; close: () => void }) => unknown;
};

export type DropdownSession = {
  token: symbol;
  trigger: HTMLElement;
  anchor: HTMLElement;
  direction: 'ltr' | 'rtl';
  modal: OverlayHandle | undefined;
  connection: DrDropdownConnection;
  navigation: Readonly<Ref<DropdownNavigation | undefined>>;
};
