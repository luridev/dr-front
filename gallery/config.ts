import type { GalleryGroup } from '~/gallery/types';

export const galleryGroups: Array<GalleryGroup> = [
  {
    title: 'Showcases',
    stories: [{
      id: 'configuration/components/DrFrontProvider/FocusShowcase/FocusShowcase',
      title: 'Focus Showcase',
      description: 'Keyboard focus, field states, internal actions, dialogs, and notifications on one page.',
    }],
  },
  { title: 'Dialogs',
    stories: [{
      id: 'overlays/components/DrDropdown/DrDropdownGallery',
      title: 'DrDropdown',
      description: 'Trigger bindings, editable suggestions, floating panels and mobile dialogs.',
    }, {
      id: 'dialogs/components/DrDialog/DrDialogGallery',
      title: 'DrDialog',
      description: 'Messages, confirmations and forms with controlled visibility.',
    }, {
      id: 'dialogs/composables/useDrDialog/DrDialogServiceGallery',
      title: 'useDrDialog',
      description: 'Messages and confirmations with promise results.',
    }, {
      id: 'dialogs/components/DrDialog/DrDialogFocus/DrDialogFocus',
      title: 'Dialog focus',
      description: 'Nested dialogs, focus containment and explicit return targets.',
    }] },
  {
    title: 'Configuration',
    stories: [{
      id: 'configuration/components/DrFrontProvider/DrFrontProviderGallery',
      title: 'DrFrontProvider',
      description: 'Configuration, notifications and modal Select in one provider.',
    }, {
      id: 'configuration/components/DrConfigProvider/DrConfigProviderGallery',
      title: 'DrConfigProvider',
      description: 'Reactive language, locale, message overrides, and nested providers.',
    }],
  },
  {
    title: 'Actions',
    stories: [
      {
        id: 'collections/components/DrMenu/DrMenuGallery',
        title: 'DrMenu · DrMenuItem · DrDivider',
        description: 'Note actions, keyboard navigation, disabled commands and standalone menus.',
      },
      {
        id: 'actions/components/DrButton/DrButtonGallery',
        title: 'DrButton · DrIconButton',
        description: 'Compare hover, press, keyboard focus, loading and disabled states across variants.',
      },
      {
        id: 'actions/components/DrButtonBase/DrButtonBaseGallery',
        title: 'DrButtonBase',
        description: 'Standalone buttons, feedback and keyboard control in a file toolbar.',
      },
      {
        id: 'actions/components/DrIconButton/DrIconButtonGallery',
        title: 'DrIconButton',
        description: 'Pin a note, adjust reading preferences and return focus to the settings button.',
      },
    ],
  },
  {
    title: 'Forms',
    stories: [
      {
        id: 'collections/components/DrListbox/DrListboxGallery',
        title: 'DrListbox',
        description: 'Standalone selection, groups, limits and dropdowns with button and editable triggers.',
      },
      {
        id: 'collections/components/DrGridList/DrGridListGallery',
        title: 'DrGridList',
        description: 'Selectable groups, row actions, nested dialogs and filtered grids.',
      },
      {
        id: 'forms/components/DrInput/DrInputGallery',
        title: 'DrInput',
        description: 'Text, validation, and slots.',
      },
      {
        id: 'forms/components/DrInputBase/DrInputBaseGallery',
        title: 'DrInputBase',
        description: 'Filter files, compare field layouts and edit a filename with custom actions.',
      },
      {
        id: 'forms/components/DrAutocomplete/DrAutocompleteGallery',
        title: 'DrAutocomplete',
        description: 'Free text, matching suggestions and keyboard confirmation.',
      },
      {
        id: 'forms/components/DrMaskedInput/DrMaskedInputGallery',
        title: 'DrMaskedInput',
        description: 'Patterns and arbitrary precision integers with canonical string models.',
      },
      {
        id: 'forms/components/DrInputNumber/DrInputNumberGallery',
        title: 'DrInputNumber',
        description: 'Steps and limits.',
      },
      {
        id: 'forms/components/DrInputDate/DrInputDateGallery',
        title: 'DrInputDate',
        description: 'Dates and input states.',
      },
      {
        id: 'forms/components/DrInputTime/DrInputTimeGallery',
        title: 'DrInputTime',
        description: 'Time and precision.',
      },
      {
        id: 'forms/components/DrTextarea/DrTextareaGallery',
        title: 'DrTextarea',
        description: 'Multiline text and actions.',
      },
      {
        id: 'forms/components/DrSelect/DrSelectGallery',
        title: 'DrSelect',
        description: 'Selection and states.',
      },
      {
        id: 'forms/components/DrSelect/DrSelectMultipleGallery',
        title: 'Multiple selection · DrSelect',
        description: 'Immediate selection, limits, locked values and custom summaries.',
      },
      {
        id: 'forms/components/DrCheckbox/DrCheckboxGallery',
        title: 'DrCheckbox · DrCheckboxBase',
        description: 'Checked, indeterminate and disabled states, select all, and decorative indicators.',
      },
      {
        id: 'forms/components/DrRadioGroup/DrRadioGroupGallery',
        title: 'DrRadioGroup',
        description: 'Options and custom labels.',
      },
      {
        id: 'forms/components/DrFilePickerButton/DrFilePickerButtonGallery',
        title: 'DrFilePickerButton',
        description: 'File selection and states.',
      },
      {
        id: 'forms/components/DrControl/DrControlGallery',
        title: 'DrControl',
        description: 'Custom field wrapper.',
      },
      {
        id: 'forms/components/DrControlGroup/DrControlGroupGallery',
        title: 'DrControlGroup · useControlsState',
        description: 'Grouped fields and validation.',
      },
    ],
  },
  {
    title: 'Output and feedback',
    stories: [
      {
        id: 'dataDisplay/components/DrOutput/DrOutputGallery',
        title: 'DrOutput',
        description: 'Results and loading.',
      },
      {
        id: 'feedback/components/DrMessage/DrMessageGallery',
        title: 'DrMessage',
        description: 'Messages and errors.',
      },
      {
        id: 'feedback/components/DrProgress/DrProgressGallery',
        title: 'DrProgress',
        description: 'Determinate and indeterminate progress.',
      },
      {
        id: 'feedback/toasts/components/DrToastHost/DrToastGallery',
        title: 'DrToastHost · toast',
        description: 'Notifications and queues.',
      },
    ],
  },
  {
    title: 'Layout and navigation',
    stories: [
      {
        id: 'layout/components/DrSection/DrLayoutGallery',
        title: 'Layout',
        description: 'Sections, grids, and panels.',
      },
      {
        id: 'layout/components/DrResizeHandle/DrResizeHandleGallery',
        title: 'DrResizeHandle',
        description: 'Resize adjacent panels by dragging or using the keyboard.',
      },
      {
        id: 'navigation/tabs/components/DrTabSwitcher/DrTabsGallery',
        title: 'DrTabSwitcher · DrTabPanel',
        description: 'Tabs and panels.',
      },
      {
        id: 'icons/DrIconsGallery',
        title: 'Icons',
        description: 'Size and color.',
      },
    ],
  },
];
