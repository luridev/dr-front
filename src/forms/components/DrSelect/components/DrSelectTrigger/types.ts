import type { DropdownTrigger } from '@/overlays/components/DrDropdown/types';

export type DrSelectTriggerProps = {
  id: string;
  disabled: boolean;
  isPlaceholder: boolean;
  valueId?: string | undefined;
  aria: DropdownTrigger['native']['aria'];
  accessibleLabel: string;
  labelledBy?: string | undefined;
  invalid: boolean;
  describedBy?: string | undefined;
};

export type DrSelectTriggerEmits = {
  click: [event: MouseEvent];
  keydown: [event: KeyboardEvent];
};

export type DrSelectTriggerExposed = {
  readonly element: HTMLButtonElement | null;
  focus(options?: FocusOptions): void;
};
