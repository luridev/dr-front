import type { InjectionKey } from 'vue';
import type { ListboxField } from '@/collections/components/DrListbox/types';

// Descendants of a composite share one Tab stop. A new overlay starts its own tab order.
export const compositeTabIndexKey: InjectionKey<-1 | undefined> = Symbol('DrCompositeTabIndex');

export const listboxFieldKey: InjectionKey<ListboxField | undefined> = Symbol('DrListboxField');
