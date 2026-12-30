export type DocumentLayer = {
  token: symbol;
  ancestors: ReadonlyArray<symbol>;
  backgroundRoot: HTMLElement;
  close: () => void;
  restoreFocusTo: HTMLElement | null;
  element?: HTMLElement;
  canReturnFocus?: () => boolean;
};

export type BackgroundOwnership = {
  owners: Set<symbol>;
  originalInert: string | null;
};

export type OverflowSnapshot = {
  element: HTMLElement;
  value: string;
  priority: string;
};
