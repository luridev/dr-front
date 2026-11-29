import type {
  DrConfigContext, DrLanguage, DrMessageKey, DrMessages, DrTranslate, DrTranslationRequest, MessageArguments,
} from '@/configuration/types';

export function createTranslator<Keys extends DrMessageKey>(
  context: DrConfigContext,
  messages: Record<DrLanguage, DrMessages<Keys>>,
): DrTranslate<Keys> {
  return <K extends Keys>(key: K, ...args: MessageArguments<K>) => {
    const { language, translators } = context.value;
    const dictionary = messages[language];

    if (!Object.hasOwn(dictionary, key)) {
      throw new Error(`Dr Front: unknown message "${key}".`);
    }

    const request = (args.length === 0
      ? { language, key }
      : { language, key, params: args[0] }) as DrTranslationRequest;

    for (const translate of translators) {
      const result = translate(request);

      if (result !== undefined) {
        return result;
      }
    }

    return dictionary[key](...args);
  };
}
