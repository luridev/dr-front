import type { DrDropdownProps } from '@/index';

export type TestTriggerProps = {
  available: boolean;
  version: number;
  disabled: boolean;
};

export type LifecycleProps = Partial<TestTriggerProps> & {
  ready?: boolean;
  local?: boolean;
  commands?: boolean;
  initiallyOpen?: boolean;
  reject?: boolean;
  combobox?: DrDropdownProps['combobox'];
  selectTrigger?: 'dom' | 'base' | 'custom';
  items?: ReadonlyArray<string>;
  fieldsetDisabled?: boolean;
  restore?: 'fallback' | 'none' | 'opener' | 'editor' | 'unavailable';
  blocked?: boolean;
  removed?: boolean;
  tall?: boolean;
  width?: DrDropdownProps['width'];
  rtl?: boolean;
};
