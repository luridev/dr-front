import type { DrDropdownConnection } from '@/overlays/components/DrDropdown/types';

export type DrMenuScopeProps = {
  disabled: boolean;
  scheduleUpdate: () => void;
  connection?: DrDropdownConnection | undefined;
};
