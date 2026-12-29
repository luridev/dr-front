import type { DrButtonBaseEmits } from '@/actions/components/DrButtonBase/types';

// Infer the payload from the event name, not the last overload of Vue's emit.
export function bindButtonEvent<Name extends keyof DrButtonBaseEmits>(
  name: Name,
  emit: (name: NoInfer<Name>, ...args: DrButtonBaseEmits[Name]) => void,
) {
  return emit.bind(null, name);
}
