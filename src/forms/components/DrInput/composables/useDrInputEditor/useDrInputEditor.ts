import { inject, nextTick, onScopeDispose, provide } from 'vue';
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
  let pendingEnd: ReturnType<typeof setTimeout> | undefined;

  function cancelPendingEnd() {
    if (pendingEnd !== undefined) {
      clearTimeout(pendingEnd);
      pendingEnd = undefined;
    }
  }

  onScopeDispose(cancelPendingEnd);

  function getInputValue() {
    const element = input.value;
    const value = model.value;

    if (element === null || readonly()) {
      return value;
    }

    if (composing || pendingEnd !== undefined) {
      return element.value;
    }

    // Like Vue's v-model.trim, keep word separators while the user is typing.
    if (trim === true && element.matches(':focus') && element.value.trim() === value) {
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
      cancelPendingEnd();
      composing = event?.isComposing === true;
      model.value = input.value.value;

      // Rejected edits can leave the model unchanged and skip a render.
      if (!composing) {
        void nextTick(syncInput);
      }
    }
  }

  function handleCompositionEnd() {
    composing = false;
    cancelPendingEnd();

    // Firefox can run microtasks before the final input. Keep the DOM value
    // through that render and reconcile in the next task if no input follows.
    pendingEnd = setTimeout(() => {
      pendingEnd = undefined;
      syncInput();
    }, 0);
  }

  return { getInputValue, handleInput, handleCompositionEnd };
}
