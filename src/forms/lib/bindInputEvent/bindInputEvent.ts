import type { DrInputBaseEmits } from '@/forms/components/DrInputBase/types';

// Infer the payload from the event name, not the last overload of Vue's emit.
export function bindInputEvent<Name extends keyof DrInputBaseEmits>(
  name: Name,
  emit: (name: NoInfer<Name>, ...args: DrInputBaseEmits[Name]) => void,
) {
  return emit.bind(null, name);
}
