import type { ComputedRef, Ref } from 'vue';

export type DialogFocusSetup = {
  root: Readonly<Ref<HTMLElement | null>>;
  floatingTarget?: Readonly<Ref<HTMLElement | null>>;
  active: ComputedRef<boolean>;
  initialFocus?: (root: HTMLElement) => HTMLElement | null | undefined;
  defaultFocus?: () => HTMLElement | null;
  returnFocus: (() => HTMLElement | false) | undefined;
};
