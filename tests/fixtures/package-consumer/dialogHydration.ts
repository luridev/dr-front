import { DrButtonBase, type DrButtonBaseExposed, DrConfigProvider, DrDialog, DrIconButton, DrModalHost, DrSelect, useDrDialog } from '@protoapps/dr-front';
import { DrSettingsIcon } from '@protoapps/dr-front/icons';
import { DrAutocomplete, type DrAutocompleteSlots } from '@protoapps/dr-front';
import { DrDropdown, type DrDropdownSlots } from '@protoapps/dr-front';
import { DrListbox, type DrListboxSlots } from '@protoapps/dr-front';
import { DrGridList, type DrGridListSlots } from '@protoapps/dr-front';
import { DrDivider, DrMenu, DrMenuItem, type DrMenuSlots } from '@protoapps/dr-front';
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
      const reopen = useTemplateRef<DrButtonBaseExposed>('reopen');
      const open = ref(true);
      const nested = ref(false);
      const selected = ref([0]);
      const languages = ref(['English']);
      const crew = ref([1]);
      const priority = ref(0);
      const choice = ref(0);
      const location = ref('Lo');
      const invoked = ref('');
      const items = [0, 1, 2] as const;

      return () => h(DrModalHost, { backgroundRoot: root.value }, {
        default: () => h('main', { ref: 'background', id: 'hydrated-background' }, [
          h(DrDropdown, { title: 'Hydrated panel', returnFocus: () => reopen.value?.element ?? null }, {
            trigger: ({ dom }) => h('button', { ...dom, type: 'button', id: 'hydrated-trigger' }, 'Open panel'),
            default: ({ close }) => h('button', { onClick: close }, 'Close panel'),
          } satisfies DrDropdownSlots),
          h('span', { id: 'priority-label' }, 'Priority'),
          h(DrDropdown, { popup: 'grid', combobox: 'select-only' }, {
            trigger: ({ native }) => h(DrButtonBase, {
              ...native, aria: { ...native.aria, ariaLabelledBy: 'priority-label' },
            }, () => String(priority.value)),
            default: ({ connection }) => h(DrGridList<number>, {
              connection, items, modelValue: priority.value, aria: { ariaLabelledBy: 'priority-label' },
              'onUpdate:modelValue': (value: number) => { priority.value = value; },
            }),
          } satisfies DrDropdownSlots),
          h(DrSelect<number>, {
            items, modelValue: choice.value, label: 'Hydrated choice',
            'onUpdate:modelValue': (value: number) => { choice.value = value; },
          }),
          h(DrSelect<string, 'multiple', true>, {
            mode: 'multiple', clearable: true, modelValue: languages.value,
            items: ['English', 'French', 'German'], label: 'Hydrated languages',
            'onUpdate:modelValue': (value: string[]) => { languages.value = value; },
          }),
          h(DrAutocomplete<string>, {
            items: ['London', 'Oslo'], modelValue: location.value, label: 'Hydrated location',
            itemText: String, clearable: false,
            'onUpdate:modelValue': (value: string) => { location.value = value; },
          }, {
            item: ({ item }) => [h('strong', item)],
          } satisfies DrAutocompleteSlots<string>),
          h(DrMenu<string | null>, {
            items: ['Undo', null, 'Redo'], aria: { ariaLabel: 'History' },
            itemDisabled: (item: string | null) => item === 'Undo',
          }, {
            item: ({ item, index }) => [
              item == null ? h(DrDivider) : h(DrMenuItem, {
                onInvoke: () => { invoked.value += item + index; },
              }, () => item),
            ],
          } satisfies DrMenuSlots<string | null>),
          h('output', { id: 'command-log' }, invoked.value),
          h(DrListbox<number, 'multiple', string>, {
            items, mode: 'multiple', modelValue: selected.value,
            'onUpdate:modelValue': (value: number[]) => { selected.value = value; },
            groupBy: (item: number) => item === 2 ? null : 'Digits',
            aria: { ariaLabel: 'Hydrated numbers' },
          }, {
            group: ({ group, count }) => [h('span', group + ' ' + count)],
            item: ({ item, index }) => [h('span', { 'data-index': index }, String(item))],
          } satisfies DrListboxSlots<number, string>),
          h(DrGridList<number, 'multiple', string>, {
            items, mode: 'multiple', modelValue: crew.value, selectGroups: true,
            'onUpdate:modelValue': (value: number[]) => { crew.value = value; },
            groupBy: () => 'Crew', aria: { ariaLabel: 'Hydrated crew' },
          }, {
            item: ({ item, disabled }) => [h('span', String(item)), h(DrButtonBase, { disabled }, () => 'Details ' + item)],
          } satisfies DrGridListSlots<number, string>),
          h(DrButtonBase, {
            ref: 'reopen',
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
