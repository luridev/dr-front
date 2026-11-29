import { useDrConfig } from '@/configuration/composables/useDrConfig/useDrConfig';
import { createTranslator } from '@/configuration/lib/createTranslator/createTranslator';
import { dialogMessages } from '@/configuration/messages/dialog';

export function useDialogTranslation() {
  return createTranslator(useDrConfig(), dialogMessages);
}
