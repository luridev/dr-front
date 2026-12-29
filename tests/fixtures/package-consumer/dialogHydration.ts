import { DrButtonBase, DrConfigProvider, DrDialog, DrModalHost, useDrDialog } from '@protoapps/dr-front';
import { createSSRApp, defineComponent, h, ref, useTemplateRef } from 'vue';

const ReviewAction = defineComponent({
  inheritAttrs: false,
  setup() {
    const dialog = useDrDialog();
    const reviewed = ref(false);

    async function review() {
      if (await dialog.confirm({ title: 'Approve import?' })) {
        await dialog.message({ title: 'Import approved', aria: { role: 'alertdialog' } });
        reviewed.value = true;
      }
    }

    return () => h('div', [
      h('button', { onClick: review }, 'Review import'),
      h('output', reviewed.value ? 'Reviewed' : ''),
    ]);
  },
});

export function createDialogApp() {
  return createSSRApp({
    inheritAttrs: false,
    setup() {
      const root = useTemplateRef<HTMLElement>('background');
      const open = ref(true);
      const nested = ref(false);

      return () => h(DrModalHost, { backgroundRoot: root.value }, {
        default: () => h('main', { ref: 'background', id: 'hydrated-background' }, [
          h(DrButtonBase, {
            aria: { ariaHasPopup: 'dialog', ariaExpanded: open.value },
            onClick: () => { open.value = true; },
          }, () => 'Open again'),
          h(DrDialog, {
            modelValue: open.value, title: 'Hydrated dialog', class: 'PackageDialog',
            description: 'Opened after hydration',
            'onUpdate:modelValue': value => { open.value = value; },
          }, {
            default: () => [
              h(DrConfigProvider, {
                translate: ({ key }) => key === 'dialog.cancel' ? 'Keep reviewing' : undefined,
              }, () => h(ReviewAction)),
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
