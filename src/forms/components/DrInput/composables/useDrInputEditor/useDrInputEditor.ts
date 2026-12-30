import { inject, nextTick, provide } from 'vue';
import { drInputEditorKey } from '@/forms/components/DrInput/composables/useDrInputEditor/config';
import type {
  DrInputEditor,
  DrInputEditorFactory,
  DrInputEditorParams,
} from '@/forms/components/DrInput/composables/useDrInputEditor/types';

export function provideDrInputEditor(factory: DrInputEditorFactory) {
  provide(drInputEditorKey, factory);
}

export function useDrInputEditor({ input, model, readonly, trim }: DrInputEditorParams): DrInputEditor {
  const factory = inject(drInputEditorKey, undefined);

  provide(drInputEditorKey, undefined);

  if (factory !== undefined) {
    return factory({ input, model, readonly });
  }

  let composing = false;

  function getInputValue() {
    const element = input.value;
    const value = model.value;

    if (element === null || readonly()) {
      return value;
    }

    // Like Vue's v-model.trim, keep word separators while the user is typing.
    if (composing || (trim === true && element.matches(':focus') && element.value.trim() === value)) {
      return element.value;
    }

    return value;
  }

  function syncInput() {
    const element = input.value;
    const value = getInputValue();

    if (element !== null && element.value !== value) {
      element.value = value;
    }
  }

  function handleInput(event?: InputEvent) {
    if (input.value !== null && !readonly()) {
      composing = event?.isComposing === true;
      model.value = input.value.value;

      // Rejected edits can leave the model unchanged and skip a render.
      void nextTick(syncInput);
    }
  }

  function handleCompositionEnd() {
    composing = false;
    void nextTick(syncInput);
  }

  return { getInputValue, handleInput, handleCompositionEnd };
}
