import type { DrDropdownProps, DropdownSession } from '@/overlays/components/DrDropdown/types';

export type DrDropdownFloatingProps = Required<Pick<DrDropdownProps, 'width' | 'placement'>> & {
  title: string;
  session: DropdownSession;
  suspended: boolean;
  id: string;
};

export type DrDropdownFloatingEmits = {
  leave: [];
  hidden: [];
};
