import { computed, useId } from 'vue';
import { useCollectionNavigation } from '@/collections/composables/useCollectionNavigation/useCollectionNavigation';
import { useGroupedCollection } from '@/collections/composables/useGroupedCollection/useGroupedCollection';
import { createSelection } from '@/collections/lib/createSelection/createSelection';
import { useDrTranslation } from '@/configuration/composables/useDrTranslation/useDrTranslation';
import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';
import type { Ref } from 'vue';
import type { CollectionNavigationSettings } from '@/collections/composables/useCollectionNavigation/types';
import type {
  CollectionMode, CollectionProps, CollectionRow, CollectionValue, GroupToggle,
} from '@/collections/composables/useSelectionList/types';
import type { SelectionValue } from '@/collections/lib/createSelection/types';

export function useSelectionList<T extends CollectionValue, M extends CollectionMode | undefined, G>(
  props: CollectionProps<T, M, G> & { selectGroups?: boolean | undefined },
  list: Readonly<Ref<HTMLElement | null>>,
  emit: (event: 'update:modelValue', value: SelectionValue<T, M>) => void,
  settings: CollectionNavigationSettings = {},
) {
  const t = useDrTranslation();
  const uid = useId();
  const emptyId = `${uid}-empty`;
  const multiple = computed(() => props.mode === 'multiple');
  const selection = computed(() => createSelection<T, M>(props));
  const groups = useGroupedCollection<T, G>(props);

  const sections = computed(() => groups.value.map((section) => {
    const rows = section.rows.map(({ item, index, key, id }) => {
      const selected = selection.value.has(key);
      const disabled = props.itemDisabled?.(item) === true || (!selected && selection.value.full);

      return { item, index, id, selected, disabled };
    });

    const scope = props.selectGroups === true && section.group != null
      ? selection.value.describe?.(rows.map((row) => row.item))
      : undefined;

    const toggle: GroupToggle<SelectionValue<T, M>> | undefined = scope == null
      ? undefined
      : { ...scope, id: `${section.id}-toggle`, selected: false };

    return { ...section, rows, toggle };
  }));

  const rows = computed(() => sections.value.flatMap<CollectionRow<T> | GroupToggle<SelectionValue<T, M>>>(
    (section) => section.toggle == null ? section.rows : [section.toggle, ...section.rows],
  ));

  function choose(row: CollectionRow<T> | GroupToggle<SelectionValue<T, M>>) {
    const next = 'item' in row ? selection.value.next(row.item) : row.next();

    if (next !== undefined) {
      emit('update:modelValue', next);

      if (!multiple.value) {
        props.connection?.close();
      }
    }
  }

  const navigation = useCollectionNavigation({ list, rows, connection: () => props.connection, choose, ...settings });
  const { activeId, virtual } = navigation;

  const attributes = computed(() => {
    const aria = props.aria;
    const labelledBy = isNonBlankString(aria?.ariaLabelledBy) ? aria.ariaLabelledBy : undefined;
    const label = isNonBlankString(aria?.ariaLabel) ? aria.ariaLabel : t('select.choose');
    const hint = aria?.ariaDescribedBy;

    return {
      id: props.connection?.id ?? uid,
      tabindex: virtual.value ? -1 : 0,
      ariaLabel: labelledBy == null ? label : undefined,
      ariaLabelledBy: labelledBy,
      ariaDescribedBy: rows.value.length > 0 ? hint : [hint, emptyId].filter(isNonBlankString).join(' '),
      ariaMultiselectable: multiple.value || undefined,
      ariaActiveDescendant: virtual.value ? undefined : activeId.value,
      initialFocus: props.connection?.focus === 'panel' ? '' : undefined,
    };
  });

  function caption(value: CollectionValue, index: number, kind: 'listbox.group' | 'listbox.option') {
    if (typeof value === 'object' || typeof value === 'function' || value === '') {
      return t(kind, { number: index + 1 });
    }

    return String(value);
  }

  function focus(options?: FocusOptions) {
    if (!virtual.value) {
      list.value?.focus(options);
    }
  }

  return { ...navigation, attributes, caption, emptyId, focus, multiple, sections };
}
