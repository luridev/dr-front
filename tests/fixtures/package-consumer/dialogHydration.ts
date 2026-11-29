import { DrDialog, DrModalHost } from '@protoapps/dr-front';
import { createSSRApp, h, ref, useTemplateRef } from 'vue';

export function createDialogApp() {
  return createSSRApp({
    inheritAttrs: false,
    setup() {
      const root = useTemplateRef<HTMLElement>('background');
      const open = ref(true);
      const nested = ref(false);

      return () => h(DrModalHost, { backgroundRoot: root.value }, {
        default: () => h('main', { ref: 'background', id: 'hydrated-background' }, [
          h('button', { onClick: () => { open.value = true; } }, 'Open again'),
          h(DrDialog, {
            modelValue: open.value, title: 'Hydrated dialog', class: 'PackageDialog',
            description: 'Opened after hydration',
            'onUpdate:modelValue': value => { open.value = value; },
          }, {
            default: () => [
              h('button', { onClick: () => { nested.value = true; } }, 'Open nested'),
              h(DrDialog, {
                modelValue: nested.value, title: 'Nested dialog',
                'onUpdate:modelValue': value => { nested.value = value; },
              }),
            ],
          }),
        ]),
      });
    },
  });
}
