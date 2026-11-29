import type { DrLanguage } from '@/configuration/types';

const en = {
  'dialog.close': () => 'Close',
  'dialog.ok': () => 'OK',
  'dialog.cancel': () => 'Cancel',
};

export const dialogMessages = {
  en,
  ru: {
    'dialog.close': () => 'Закрыть',
    'dialog.ok': () => 'OK',
    'dialog.cancel': () => 'Отмена',
  },
} satisfies Record<DrLanguage, typeof en>;
