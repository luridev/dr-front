import type { InjectionKey } from 'vue';

// Descendants of a composite share one Tab stop. A new overlay starts its own tab order.
export const compositeTabIndexKey: InjectionKey<-1 | undefined> = Symbol('DrCompositeTabIndex');
