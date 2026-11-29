import { defineComponent, h, inject, provide } from 'vue';
import type { InjectionKey } from 'vue';

const contextKey: InjectionKey<() => string> = Symbol('local dialog context');

export const LocalProvider = defineComponent({
  inheritAttrs: false,
  props: { label: { type: String, required: true } },
  setup(props, { slots }) {
    provide(contextKey, () => props.label);

    return () => slots.default?.();
  },
});

export const DialogField = defineComponent({
  inheritAttrs: false,
  setup() {
    const label = inject(contextKey);

    return () => h('label', [label?.(), h('input')]);
  },
});
