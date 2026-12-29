import type { TemplateRef } from 'vue';
import type { ButtonExposed } from '@/actions/types';

export function createButtonHandle(button: TemplateRef<HTMLButtonElement>): ButtonExposed {
  return {
    get element() {
      return button.value;
    },
    focus(options) {
      button.value?.focus(options);
    },
  };
}
