import { shallowRef } from 'vue';
import type { DrDropdownConnection, DropdownNavigation } from '@/overlays/components/DrDropdown/types';

export function createDropdownConnection(
  options: Omit<DrDropdownConnection, 'register'>,
) {
  const owner = shallowRef<DropdownNavigation>();

  const connection: DrDropdownConnection = {
    ...options,
    register(navigation) {
      if (owner.value != null) {
        throw new Error('DrDropdown accepts a single navigation owner.');
      }

      owner.value = navigation;

      return () => {
        if (owner.value === navigation) {
          owner.value = undefined;
        }
      };
    },
  };

  return { connection, navigation: owner };
}
