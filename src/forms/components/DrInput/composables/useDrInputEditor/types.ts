import type { HTMLAttributes, MaybeRef, Ref } from 'vue';

export type DrInputEditorParams = {
  input: Readonly<Ref<HTMLInputElement | null>>;
  model: Ref<string>;
  trim?: boolean | undefined;
  readonly: () => boolean;
};

export type DrInputEditor = {
  inputMode?: MaybeRef<HTMLAttributes['inputmode']>;
  handleInput?: (event?: InputEvent) => void;
  handleCompositionEnd?: () => void;
  getInputValue?: () => string;
};

export type DrInputEditorFactory = (params: DrInputEditorParams) => DrInputEditor;
