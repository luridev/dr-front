import type { ComputedRef } from 'vue';
import type { dialogMessages } from '@/configuration/messages/dialog';
import type { en } from '@/configuration/messages/en';

type EnglishMessages = typeof en & typeof dialogMessages.en;

export type DrLanguage = 'en' | 'ru';
export type DrLocale = 'en-US' | 'en-GB' | 'ru-RU';
export type DrMessageKey = keyof EnglishMessages;

export type DrMessages<Keys extends DrMessageKey = keyof typeof en> = {
  readonly [Key in Keys]: (...args: MessageArguments<Key>) => string;
};

export type MessageArguments<K extends DrMessageKey> = Parameters<EnglishMessages[K]>;

export type DrTranslate<Keys extends DrMessageKey = keyof typeof en> =
  <K extends Keys>(key: K, ...args: MessageArguments<K>) => string;

export type DrTranslationRequest = {
  [Key in DrMessageKey]: { key: Key; language: DrLanguage } & (
    MessageArguments<Key> extends [infer Params] ? { params: Params } : { params?: never }
  );
}[DrMessageKey];

export type DrTranslateOverride = (request: DrTranslationRequest) => string | undefined;

export type DrConfigProviderProps = {
  language?: DrLanguage | undefined;
  locale?: DrLocale | undefined;
  translate?: DrTranslateOverride | undefined;
};

export type DrResolvedConfig = Readonly<{
  explicitLanguage?: DrLanguage | undefined;
  explicitLocale?: DrLocale | undefined;
  language: DrLanguage;
  locale: DrLocale;
  translators: ReadonlyArray<DrTranslateOverride>;
}>;

export type DrConfigContext = ComputedRef<DrResolvedConfig>;
