import type { ButtonEmits } from '@/actions/types';

// Infer the payload from the event name, not the last overload of Vue's emit.
export function bindButtonEvent<Name extends keyof ButtonEmits>(
  name: Name,
  emit: (name: NoInfer<Name>, ...args: ButtonEmits[Name]) => void,
) {
  return emit.bind(null, name);
}
