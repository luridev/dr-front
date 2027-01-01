export const publicRuntimeExports = [
  'DrFrontProvider', 'DrConfigProvider', 'DrButton', 'DrButtonBase', 'DrIconButton', 'DrOutput', 'DrMessage', 'DrProgress', 'DrToastHost', 'useDrToast',
  'DrCheckbox', 'DrCheckboxBase', 'DrControl', 'DrControlGroup', 'DrFilePickerButton',
  'DrInput', 'DrInputBase', 'DrAutocomplete', 'DrMaskedInput', 'DrInputDate', 'DrInputNumber', 'DrInputTime', 'DrRadioGroup', 'DrSelect', 'DrTextarea',
  'useControlsState', 'DrExpandableSection', 'DrGrid', 'DrGridItem', 'DrResizeHandle', 'DrSection',
  'DrTabPanel', 'DrTabSwitcher', 'DrModalHost', 'DrDropdown', 'DrDialog', 'useDrDialog',
  'DrListbox', 'DrGridList', 'DrMenu', 'DrMenuItem', 'DrDivider',
];

export const publicTypeExports = [
  'DrDialogAria', 'DrOutputAria', 'DrInputAria', 'DrInputDateAria', 'DrInputNumberAria', 'DrInputTimeAria', 'DrTextareaAria', 'DrTabSwitcherAria',
  'DrDialogProps', 'DrDialogEmits', 'DrDialogSlots',
  'DrListboxAria', 'DrListboxEmits', 'DrListboxExposed', 'DrListboxMode', 'DrListboxProps', 'DrListboxSlots',
  'DrMenuAria', 'DrMenuProps', 'DrMenuSlots', 'DrMenuItemAria', 'DrMenuItemEmits', 'DrMenuItemProps', 'DrMenuItemSlots',
  'DrSelectEmits', 'DrSelectExposed', 'DrSelectMode', 'DrSelectProps', 'DrSelectSlots',
  'DrAutocompleteAria', 'DrAutocompleteEmits', 'DrAutocompleteExposed', 'DrAutocompleteProps', 'DrAutocompleteSlots',
  'DrGridListAria', 'DrGridListEmits', 'DrGridListExposed', 'DrGridListMode', 'DrGridListProps', 'DrGridListSlots',
  'DrDropdownProps', 'DrDropdownEmits', 'DrDropdownExposed', 'DrDropdownSlots', 'DrDropdownConnection',
  'DrDialogOptions', 'DrDialogButtonOptions', 'DrDialogMessageOptions', 'DrDialogConfirmOptions', 'DrDialogService',
  'DrLanguage', 'DrLocale', 'DrFrontProviderProps', 'DrConfigProviderProps', 'DrMessageKey', 'DrTranslationRequest', 'DrTranslateOverride',
  'DrToastService', 'DrToastOptions', 'DrToastVariantOptions', 'DrToastVariant',
  'DrButtonVariant', 'DrButtonAria', 'DrIconButtonAria', 'DrFocusRing', 'DrInputDateStatus', 'DrInputNumberStatus',
  'DrButtonBaseProps', 'DrButtonBaseEmits', 'DrButtonBaseExposed',
  'DrInputBaseAria', 'DrInputBaseProps', 'DrInputBaseEmits', 'DrInputBaseExposed',
  'DrIconButtonProps', 'DrIconButtonEmits', 'DrIconButtonExposed',
  'DrMessageData', 'DrErrorMessageData', 'DrMessageAria', 'DrMessageProps',
  'DrProgressAria', 'DrProgressProps', 'DrProgressSize', 'DrProgressState',
  'DrCheckboxBaseProps',
  'DrResizeHandleAria', 'DrResizeHandleEmits', 'DrResizeHandleOrientation', 'DrResizeHandleProps', 'DrResizeHandleSide',
  'DrInputTimeSmallestUnit', 'DrInputTimeStatus', 'DrTextareaProps', 'DrTextareaEmits', 'DrTextareaExposed',
  'ControlStateDescriptor', 'DrMask', 'DrMaskedInputStatus', 'DrInputType',
];

export const publicIconExports = [
  'DrArrowLeftIcon', 'DrCheckIcon', 'DrChevronDownIcon', 'DrChevronUpIcon', 'DrCloseIcon',
  'DrFolderOpenIcon', 'DrPanelLeftIcon', 'DrPinIcon', 'DrPinFilledIcon', 'DrPlusIcon', 'DrPlusMinusIcon',
  'DrRefreshIcon', 'DrSaveIcon', 'DrSearchIcon', 'DrSettingsIcon',
];

export const publicEntrypoints = ['.', './icons', './styles.css'];

export const forbiddenRuntimeDependencies = ['temporal-polyfill'];
