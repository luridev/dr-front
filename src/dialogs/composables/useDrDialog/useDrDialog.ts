import { getCurrentInstance, nextTick } from 'vue';
import DrDialogPrompt from '@/dialogs/components/DrDialogPrompt/DrDialogPrompt.vue';
import { useOverlay } from '@/overlays/composables/useOverlay/useOverlay';
import { modalHostErrors } from '@/overlays/config';
import type { DrDialogPromptProps } from '@/dialogs/components/DrDialogPrompt/types';
import type { DrDialogButtonOptions, DrDialogOptions, DrDialogService } from '@/dialogs/types';

export function useDrDialog(): DrDialogService {
  if (getCurrentInstance() == null) {
    throw new Error('useDrDialog() must be called synchronously during setup().');
  }

  const overlay = useOverlay();

  function open(options: DrDialogOptions, button?: DrDialogButtonOptions, cancelButton?: DrDialogButtonOptions) {
    return new Promise<boolean>((resolve) => {
      let confirmed = false;

      function answer(value: boolean) {
        if (handle != null && overlay.isTop(handle.layer.token)) {
          confirmed = value;
          handle.close();
        }
      }

      function cancel() {
        answer(false);
      }

      const close = options.mode === 'dismissible' ? cancel : undefined;

      const props: DrDialogPromptProps = {
        title: options.title,
        description: options.description,
        role: options.aria?.role,
        button,
        cancelButton,
        close,
        answer,
      };

      const handle = overlay.open({
        content: { component: DrDialogPrompt, props },
        closeOnBackdrop: true,
        onRequestClose() { close?.(); },
        onClose() {
          void nextTick(() => {
            setTimeout(resolve, 0, confirmed);
          });
        },
      });

      if (handle == null) {
        throw new Error(modalHostErrors.inactive);
      }
    });
  }

  return {
    async message(options) {
      await open(options, options.button);
    },
    confirm(options) {
      return open(options, options.confirmButton, options.cancelButton ?? {});
    },
  };
}
