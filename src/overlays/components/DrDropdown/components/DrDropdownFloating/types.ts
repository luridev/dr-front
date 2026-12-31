import type { DrDropdownProps, DrDropdownSlots, DropdownSession } from '@/overlays/components/DrDropdown/types';

export type DrDropdownFloatingProps = Required<Pick<DrDropdownProps, 'width' | 'placement'>> & {
  title: string;
  content?: DrDropdownSlots['default'] | undefined;
  session: DropdownSession;
  suspended: boolean;
  id: string;
};

export type DrDropdownFloatingEmits = {
  leave: [];
  hidden: [];
};
