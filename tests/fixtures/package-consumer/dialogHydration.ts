import { DrButtonBase, DrConfigProvider, DrDialog, DrIconButton, DrModalHost, useDrDialog } from '@protoapps/dr-front';
import { DrSettingsIcon } from '@protoapps/dr-front/icons';
import { DrDropdown, type DrDropdownSlots } from '@protoapps/dr-front';
import { DrListbox, type DrListboxSlots } from '@protoapps/dr-front';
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
      const selected = ref([0]);
      const items = [0, 1, 2] as const;

      return () => h(DrModalHost, { backgroundRoot: root.value }, {
        default: () => h('main', { ref: 'background', id: 'hydrated-background' }, [
          h(DrDropdown, { title: 'Hydrated panel' }, {
            trigger: ({ dom }) => h('button', { ...dom, type: 'button', id: 'hydrated-trigger' }, 'Open panel'),
            default: ({ close }) => h('button', { onClick: close }, 'Close panel'),
          } satisfies DrDropdownSlots),
          h(DrListbox<number, 'multiple', string>, {
            items, mode: 'multiple', modelValue: selected.value,
            'onUpdate:modelValue': (value: number[]) => { selected.value = value; },
            groupBy: (item: number) => item === 2 ? null : 'Digits',
            aria: { ariaLabel: 'Hydrated numbers' },
          }, {
            group: ({ group, count }) => [h('span', group + ' ' + count)],
            item: ({ item, index }) => [h('span', { 'data-index': index }, String(item))],
          } satisfies DrListboxSlots<number, string>),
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
              h(DrIconButton, {
                title: 'Open nested',
                aria: { ariaHasPopup: 'dialog', ariaExpanded: nested.value },
                onClick: () => { nested.value = true; },
              }, () => h(DrSettingsIcon)),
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
