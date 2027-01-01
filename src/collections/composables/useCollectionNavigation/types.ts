import type { Ref } from 'vue';
import type { DrDropdownConnection } from '@/overlays/components/DrDropdown/types';

export type NavigationRow = {
  id: string;
  selected: boolean;
  disabled: boolean;
};

export type CollectionActions = {
  interacting: Readonly<Ref<boolean>>;
  enter: (event: KeyboardEvent, id: string | undefined) => boolean;
  leave: () => void;
  isAction: (event: Event) => boolean;
};

export type CollectionNavigationSettings = {
  actions?: CollectionActions | undefined;
  manual?: boolean;
};

export type CollectionNavigationOptions<Row> = CollectionNavigationSettings & {
  list: Readonly<Ref<HTMLElement | null>>;
  rows: Readonly<Ref<ReadonlyArray<Row>>>;
  connection: () => DrDropdownConnection | undefined;
  choose: (row: Row) => void;
};
