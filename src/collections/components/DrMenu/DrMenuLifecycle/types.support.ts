export type MenuCommand = {
  id: string;
  title?: string;
  disabled?: boolean;
  divider?: boolean;
};

export type MenuLifecycleProps = {
  items: ReadonlyArray<MenuCommand>;
  popup?: boolean;
  allDisabled?: boolean;
  action?: 'focus' | 'remove' | 'dialog' | 'hide';
};
