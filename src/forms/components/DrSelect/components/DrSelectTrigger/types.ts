import type { DropdownTrigger } from '@/overlays/components/DrDropdown/types';

export type DrSelectTriggerProps = {
  id: string;
  disabled: boolean;
  isPlaceholder: boolean;
  valueId?: string | undefined;
  dom: DropdownTrigger['dom'];
  accessibleLabel: string;
  labelledBy?: string | undefined;
  invalid: boolean;
  describedBy?: string | undefined;
};
