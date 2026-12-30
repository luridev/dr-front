import type { DrDropdownConnection } from '@/index';

export type FolderHintsProps = {
  connection: DrDropdownConnection;
  folders: ReadonlyArray<string>;
};
