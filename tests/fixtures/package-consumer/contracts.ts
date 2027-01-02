import { DrFrontProvider, DrConfigProvider, DrButton, DrIconButton, DrDialog, useDrDialog, DrOutput, DrRadioGroup, DrTabSwitcher, DrInput, DrMaskedInput, DrInputDate, DrInputNumber, DrInputTime, DrTextarea, useDrToast, useControlsState } from '@protoapps/dr-front';
import type { DrButtonAria, DrIconButtonAria, DrFrontProviderProps, DrConfigProviderProps, DrDialogProps, DrDialogEmits, DrDialogSlots, DrDialogOptions, DrDialogButtonOptions, DrDialogMessageOptions, DrDialogConfirmOptions, DrDialogService, DrLanguage, DrLocale, DrMessageKey, DrTranslationRequest, DrTranslateOverride, DrMask, DrMaskedInputStatus, DrInputNumberStatus, DrToastService, DrToastOptions, DrToastVariantOptions, DrToastVariant } from '@protoapps/dr-front';
import { DrCloseIcon } from '@protoapps/dr-front/icons';
import { DrDropdown, type DrDropdownConnection, type DrDropdownEmits, type DrDropdownExposed, type DrDropdownProps, type DrDropdownSlots } from '@protoapps/dr-front';
import { DrButtonBase, type DrButtonBaseProps, type DrButtonBaseEmits, type DrButtonBaseExposed } from '@protoapps/dr-front';
import { DrInputBase, type DrInputBaseAria, type DrInputBaseProps, type DrInputBaseEmits, type DrInputBaseExposed } from '@protoapps/dr-front';
import type { DrIconButtonProps, DrIconButtonEmits, DrIconButtonExposed } from '@protoapps/dr-front';
import { DrCheckbox, DrCheckboxBase, type DrCheckboxBaseProps } from '@protoapps/dr-front';
import { DrMessage, DrProgress, DrResizeHandle } from '@protoapps/dr-front';
import type { DrMessageAria, DrMessageData, DrErrorMessageData, DrMessageProps } from '@protoapps/dr-front';
import type {
  DrDialogAria, DrOutputAria, DrInputAria, DrInputDateAria, DrInputNumberAria, DrInputTimeAria,
  DrTabSwitcherAria, DrTextareaAria, DrInputType, DrProgressAria, DrProgressProps, DrProgressSize, DrProgressState,
  DrResizeHandleAria, DrResizeHandleEmits, DrResizeHandleOrientation, DrResizeHandleProps, DrResizeHandleSide,
} from '@protoapps/dr-front';

const indicator: DrCheckboxBaseProps = { checked: true, indeterminate: true, disabled: true };
declare const dropdown: InstanceType<typeof DrDropdown>;
const dropdownProps: DrDropdownProps = {
  popup: 'listbox', combobox: 'editable', width: 'anchor',
  returnFocus: opener => opener?.isConnected ? opener : null,
};
const dropdownAttrs: typeof dropdown.$props = dropdownProps;
const dropdownHandle: DrDropdownExposed = dropdown;
dropdownHandle.focus({ preventScroll: true });
const visibility: DrDropdownEmits['update:open'] = [true];
dropdown.$emit('update:open', ...visibility);
declare const panelSlot: Parameters<DrDropdownSlots['default']>[0];
const connection: DrDropdownConnection = panelSlot.connection;
const release = connection.register({ activeId: () => undefined, onKeydown: event => event.preventDefault() });
release();
declare const binding: Parameters<typeof dropdown.$slots.trigger>[0];
const triggerAria: DrInputBaseAria = binding.native.aria;
const buttonTriggerAria: DrButtonAria = binding.native.aria;
const iconTriggerAria: DrIconButtonAria = binding.native.aria;
// @ts-expect-error The DOM binding does not expose a mousedown handler.
binding.dom.onMousedown;
// @ts-expect-error The native binding does not expose a mousedown handler.
binding.native.onMousedown;
// @ts-expect-error The native handler needs a keyboard event, not an arbitrary event.
binding.native.onKeydown(new MouseEvent('click'));
// @ts-expect-error Active descendants must be DOM IDs.
connection.register({ activeId: () => 1 });
// @ts-expect-error Collection selection is outside the dropdown contract.
panelSlot.selected;
// @ts-expect-error Unsupported popup role.
const unsupportedPopup: typeof dropdown.$props = { title: 'Unexpected', popup: 'tooltip' };
// @ts-expect-error An optional dropdown title is still a string.
const invalidTitle: DrDropdownProps = { title: 42 };
// @ts-expect-error The return target must be an HTMLElement or null.
const invalidFocus: DrDropdownProps = { returnFocus: () => 'trigger' };
// @ts-expect-error Opening a panel takes a boolean.
dropdown.$emit('update:open', 'true');
void [dropdownAttrs, triggerAria, buttonTriggerAria, iconTriggerAria, unsupportedPopup, invalidTitle, invalidFocus];
const visual: InstanceType<typeof DrCheckboxBase>['$props'] = indicator;
declare const checkbox: InstanceType<typeof DrCheckbox>;
const partial: typeof checkbox.$props = { modelValue: false, indeterminate: true };
checkbox.$emit('update:modelValue', true);
// @ts-expect-error Partial selection does not add a third model value.
const mixedModel: typeof checkbox.$props = { modelValue: 'mixed' };
// @ts-expect-error The model event remains boolean.
checkbox.$emit('update:modelValue', 'mixed');
// @ts-expect-error The decorative indicator does not own a model.
const interactiveIndicator: typeof visual = { modelValue: true };
void [visual, partial, mixedModel, interactiveIndicator];

const panelAria: DrResizeHandleAria = { ariaLabel: 'Details height', ariaControls: 'details' };
const orientation: DrResizeHandleOrientation = 'horizontal';
const side: DrResizeHandleSide = 'end';
const handleProps: DrResizeHandleProps = { aria: panelAria, value: 160, min: 80, max: 320, orientation, side, step: 12 };
declare const handle: InstanceType<typeof DrResizeHandle>;
const handleComponent: typeof handle.$props = handleProps;
const preview: DrResizeHandleEmits['preview'] = [null];
handle.$emit('preview', ...preview);
handle.$emit('change', 172);
// @ts-expect-error The handle must identify the panel it controls.
const unboundHandle: typeof handle.$props = { ...handleProps, aria: { ariaLabel: 'Width' } };
// @ts-expect-error Only preview accepts a reset.
handle.$emit('change', null);
void [handleComponent, unboundHandle];

const progressAria: DrProgressAria = { ariaLabel: 'Transferring files' };
const progressSize: DrProgressSize = 'small';
const progressState: DrProgressState = 'warning';
const progressProps: DrProgressProps = {
  aria: progressAria, value: 1.5, max: 4, size: progressSize, state: progressState,
};
const progressComponent: InstanceType<typeof DrProgress>['$props'] = progressProps;
// @ts-expect-error A progress bar requires an accessible name even when its total is unknown.
const unnamedProgress: InstanceType<typeof DrProgress>['$props'] = { aria: {} };
void [progressComponent, unnamedProgress];

const messageData: DrMessageData = { variant: 'success', message: 'Saved' };
const errorData: DrErrorMessageData = { variant: 'error', message: 'Unable to save' };
const messageAria: DrMessageAria = { role: 'status' };
const messageProps: DrMessageProps = { ...messageData, aria: messageAria, align: 'center' };
declare const messageComponent: InstanceType<typeof DrMessage>;
const componentMessageProps: typeof messageComponent.$props = messageProps;
const minimalMessage: typeof messageComponent.$props = { message: 'Ready' };
// @ts-expect-error Data always specifies the visual variant.
const missingVariant: DrMessageData = { message: 'Ready' };
// @ts-expect-error Error data narrows the variant.
const invalidError: DrErrorMessageData = { variant: 'info', message: 'Ready' };
// @ts-expect-error Layout belongs to component props.
const alignedData: DrMessageData = { ...messageData, align: 'start' };
// @ts-expect-error Announcement policy belongs to the consumer.
const announcedData: DrMessageData = { ...messageData, aria: messageAria };
// @ts-expect-error Messages require text.
const missingMessage: typeof messageComponent.$props = { title: 'Ready' };
// @ts-expect-error Only status and alert are message roles.
const invalidMessageRole: typeof messageComponent.$props = { ...errorData, aria: { role: 'dialog' } };
// @ts-expect-error Alignment uses logical start or center.
const invalidMessageAlign: typeof messageComponent.$props = { ...messageData, align: 'left' };
void [componentMessageProps, minimalMessage, missingVariant, invalidError, alignedData, announcedData, missingMessage, invalidMessageRole, invalidMessageAlign];

declare const dialog: InstanceType<typeof DrDialog>;
const dialogProps: DrDialogProps = {
  modelValue: false, title: 'Delete?', aria: { role: 'alertdialog' }, description: 'Remove the draft?',
  mode: 'explicit', initialFocus: root => root, returnFocus: opener => opener,
};
const componentDialogProps: typeof dialog.$props = dialogProps;
const dialogAria: DrDialogAria = { role: undefined };
// @ts-expect-error The dialog owns its surface and accepts only dialog roles.
const invalidDialogAria: DrDialogAria = { role: 'menu' };
// @ts-expect-error The public role is nested in aria.
const oldDialogRole: DrDialogProps = { ...dialogProps, role: 'alertdialog' };
void [dialogAria, invalidDialogAria, oldDialogRole];
const value: DrDialogEmits['update:modelValue'] = [false];
dialog.$emit('update:modelValue', ...value);
const dialogSlots: DrDialogSlots = dialog.$slots;
// @ts-expect-error Dialog visibility is controlled by a required model.
const missingModel: typeof dialog.$props = { title: 'Delete?' };
// @ts-expect-error A title is required to name the dialog.
const missingTitle: typeof dialog.$props = { modelValue: true };
// @ts-expect-error A focus callback must resolve a DOM element or null.
const invalidFocus: DrDialogProps = { ...dialogProps, initialFocus: () => 'button' };
// @ts-expect-error Only the two named dismissal modes are supported.
const invalidMode: DrDialogProps = { ...dialogProps, mode: 'manual' };
// @ts-expect-error Dismissal is configured through mode.
const oldDismissible: DrDialogProps = { ...dialogProps, dismissible: false };
// @ts-expect-error The public dialog has no separate backdrop flag.
const oldBackdrop: DrDialogProps = { ...dialogProps, closeOnBackdrop: true };
// @ts-expect-error The model event carries a boolean.
dialog.$emit('update:modelValue', 'no');
void [componentDialogProps, dialogSlots, missingModel, missingTitle, invalidFocus, invalidMode, oldDismissible, oldBackdrop];

const prompts: DrDialogService = useDrDialog();
const options: DrDialogOptions = { title: 'Ready?', aria: { role: 'alertdialog' }, description: undefined, mode: 'dismissible' };
const action: DrDialogButtonOptions = { label: undefined, state: 'danger', size: 'large', variant: 'ghost' };
const notice: DrDialogMessageOptions = { ...options, button: action };
const question: DrDialogConfirmOptions = { ...options, confirmButton: action, cancelButton: undefined };
// @ts-expect-error Programmatic dialogs use the same nested role contract.
prompts.message({ title: 'Notice', role: 'alertdialog' });
const acknowledged: Promise<void> = prompts.message(notice);
const confirmed: Promise<boolean> = prompts.confirm(question);
// @ts-expect-error A programmatic prompt requires a title.
prompts.message({ description: 'Missing title' });
// @ts-expect-error Actions accept the variants of DrButton.
prompts.confirm({ title: 'Ready?', cancelButton: { variant: 'secondary' } });
// @ts-expect-error Custom focus belongs to the declarative dialog.
prompts.message({ title: 'Ready?', initialFocus: () => null });
// @ts-expect-error Arbitrary components are outside the service API.
prompts.open(DrInput);
void [acknowledged, confirmed];

declare const output: InstanceType<typeof DrOutput>;
const outputAria: DrOutputAria = { ariaLabel: undefined };
// @ts-expect-error The accessible name is nested in aria.
const oldOutputLabel: typeof output.$props = { accessibleLabel: 'Result' };
void [outputAria, oldOutputLabel];

const tabAria: DrTabSwitcherAria = { ariaLabel: 'Sections' };
const tabSlots: NonNullable<Parameters<typeof DrTabSwitcher<string>>[1]>['slots'] = { item: ({ item, selected, index }) => selected ? item : index };
const radioSlots: NonNullable<Parameters<typeof DrRadioGroup<number>>[1]>['slots'] = { item: ({ item, checked, disabled, index }) => checked || disabled ? item : index };
// @ts-expect-error Tabs require an item renderer.
const missingTabItem: typeof tabSlots = {};
// @ts-expect-error A group label does not render its radio options.
const missingRadioItem: typeof radioSlots = { label: () => 'Options' };
void [tabAria, tabSlots, radioSlots, missingTabItem, missingRadioItem];

declare const iconButton: InstanceType<typeof DrIconButton>;
const iconAria = {
  ariaLabel: undefined, ariaControls: 'panel', ariaDescribedBy: 'hint',
  ariaPressed: 'mixed', ariaExpanded: false, ariaHasPopup: 'menu',
} satisfies DrIconButtonAria;
const iconTriggerProps: DrIconButtonProps = {
  title: 'Pin', id: undefined, aria: iconAria, disabled: undefined, tabindex: -1, focusRing: 'inside',
};
const iconButtonProps: typeof iconButton.$props = iconTriggerProps;
const iconTrigger: DrIconButtonExposed = iconButton;
const iconAnchor: HTMLButtonElement | null = iconTrigger.element;
iconTrigger.focus({ preventScroll: true });
const iconKeydown: DrIconButtonEmits['keydown'] = [new KeyboardEvent('keydown')];
iconButton.$emit('keydown', ...iconKeydown);
iconButton.$emit('pointerdown', new PointerEvent('pointerdown'));
iconButton.$emit('click', new MouseEvent('click'));
iconButton.$emit('focus', new FocusEvent('focus'));
iconButton.$emit('blur', new FocusEvent('blur'));
// @ts-expect-error The native target belongs to the component.
iconButton.element = null;
// @ts-expect-error A key handler receives the native KeyboardEvent.
iconButton.$emit('keydown', new MouseEvent('click'));
// @ts-expect-error FocusOptions.preventScroll must remain boolean.
iconButton.focus({ preventScroll: 'yes' });
// @ts-expect-error ARIA options must be nested.
const iconFlatAria: typeof iconButton.$props = { title: 'Pin', ariaExpanded: true };
void [iconAnchor, iconFlatAria];
// @ts-expect-error The tooltip is required even when an accessible name is supplied.
const missingIconTitle: typeof iconButton.$props = { aria: { ariaLabel: 'Pin' } };
// @ts-expect-error Only a pressed state can be mixed.
const invalidExpanded: DrIconButtonAria = { ariaExpanded: 'mixed' };
// @ts-expect-error Use a boolean for a two-state toggle.
const invalidPressed: DrButtonAria = { ariaPressed: 'false' };
// @ts-expect-error A tooltip is not an ARIA popup type.
const invalidPopup: DrIconButtonAria = { ariaHasPopup: 'tooltip' };
void [iconButtonProps, missingIconTitle, invalidExpanded, invalidPressed, invalidPopup];

const comboAria: DrButtonAria = {
  role: 'combobox', ariaLabelledBy: 'label', ariaActiveDescendant: 'option', ariaExpanded: true, ariaControls: 'list',
};
const comboButton: DrButtonBaseProps = { aria: comboAria };
// @ts-expect-error Only the combobox role is supported.
const invalidButtonRole: DrButtonAria = { role: 'listbox' };
// @ts-expect-error An active descendant is identified by its DOM ID.
const invalidActiveId: DrButtonAria = { ariaActiveDescendant: 1 };
// @ts-expect-error The label reference must be a string.
const invalidButtonLabel: DrButtonAria = { ariaLabelledBy: true };
// @ts-expect-error Autocomplete belongs to editable triggers.
const editableButton: DrButtonAria = { ariaAutocomplete: 'list' };
// @ts-expect-error Icon buttons do not implement a select-only combobox.
const iconCombo: DrIconButtonAria = { role: 'combobox' };
// @ts-expect-error Icon buttons do not manage virtual focus.
const iconActiveId: DrIconButtonAria = { ariaActiveDescendant: 'option' };
void [comboButton, invalidButtonRole, invalidActiveId, invalidButtonLabel, editableButton, iconCombo, iconActiveId];

declare const button: InstanceType<typeof DrButton>;
const buttonProps: typeof button.$props = {
  variant: 'outline', size: 'small', state: 'warning', form: 'parameters', type: 'submit',
  title: undefined, tabindex: undefined, aria: { ...iconAria, ariaInvalid: undefined },
};
// @ts-expect-error Form association uses an HTML id string.
const invalidButtonForm: typeof button.$props = { form: 42 };
void invalidButtonForm;

button.$emit('click', new MouseEvent('click'));
// @ts-expect-error Click events must retain their MouseEvent payload.
button.$emit('click', 'invalid');
// @ts-expect-error Keyboard handlers are specific to the standalone trigger.
button.$emit('keydown', new KeyboardEvent('keydown'));

declare const base: InstanceType<typeof DrButtonBase>;
const triggerProps: DrButtonBaseProps = {
  type: 'button', focusRing: 'inside', aria: { ariaExpanded: false, ariaHasPopup: 'menu', ariaControls: 'tasks' },
};
const trigger: typeof base.$props = triggerProps;
const exposed: DrButtonBaseExposed = base;
const anchor: HTMLButtonElement | null = exposed.element;
exposed.focus({ preventScroll: true });
const triggerKeydown: DrButtonBaseEmits['keydown'] = [new KeyboardEvent('keydown')];
base.$emit('keydown', ...triggerKeydown);
base.$emit('pointerdown', new PointerEvent('pointerdown'));
// @ts-expect-error Feedback belongs to DrButton.
const withFeedback: typeof base.$props = { message: 'Save changes' };
// @ts-expect-error ARIA options must be nested.
const flatAria: typeof base.$props = { ariaExpanded: false };
// @ts-expect-error The native target is read-only.
base.element = null;
void [trigger, anchor, withFeedback, flatAria];

declare const editor: InstanceType<typeof DrInputBase>;
const editorAria: DrInputBaseAria = {
  role: 'combobox', ariaLabel: 'City', ariaExpanded: false, ariaControls: 'cities',
  ariaHasPopup: 'listbox', ariaActiveDescendant: undefined, ariaAutocomplete: 'list',
};
const editorProps: DrInputBaseProps = { id: 'city', type: 'text', aria: editorAria, spellCheck: false, maxLength: 30 };
const editorBinding: typeof editor.$props = { ...editorProps, modelValue: 'Tokyo' };
const editorHandle: DrInputBaseExposed = editor;
const nativeInput: HTMLInputElement | null = editorHandle.element;
editorHandle.focus({ preventScroll: true });
editorHandle.setCaretToEnd();
const composition: DrInputBaseEmits['compositionstart'] = [new CompositionEvent('compositionstart')];
editor.$emit('compositionstart', ...composition);
editor.$emit('compositionend', new CompositionEvent('compositionend'));
editor.$emit('input', new InputEvent('input'));
editor.$emit('keydown', new KeyboardEvent('keydown'));
editor.$emit('update:modelValue', 'City');
// @ts-expect-error The native input is read-only.
editor.element = null;
// @ts-expect-error A string model is required.
const missingValue: typeof editor.$props = {};
// @ts-expect-error Numeric editing has a dedicated component.
const numericEditor: typeof editor.$props = { modelValue: 1 };
// @ts-expect-error Messages belong to DrControl.
const withMessage: typeof editor.$props = { modelValue: '', message: 'City name' };
// @ts-expect-error The trigger receives ARIA options through aria.
const flatEditorAria: typeof editor.$props = { modelValue: '', ariaExpanded: true };
// @ts-expect-error The ARIA autocomplete mode differs from native autocomplete.
const invalidAutocomplete: DrInputBaseAria = { ariaAutocomplete: 'off' };
// @ts-expect-error Key events keep the original KeyboardEvent payload.
editor.$emit('keydown', 'Enter');
void [editorBinding, nativeInput, missingValue, numericEditor, withMessage, flatEditorAria, invalidAutocomplete];

declare const dateInput: InstanceType<typeof DrInputDate>;
declare const textInput: InstanceType<typeof DrInput>;
const fieldAria: NonNullable<typeof textInput.$props.aria> = {
  ariaLabel: 'Search', ariaLabelledBy: 'title', ariaDescribedBy: 'hint', ariaControls: 'results',
} satisfies DrInputAria;
const editorOnlyKeys = [
  'ariaExpanded', 'ariaHasPopup', 'ariaActiveDescendant', 'ariaAutocomplete',
] satisfies ReadonlyArray<Exclude<keyof DrInputBaseAria, keyof typeof fieldAria>>;
void [fieldAria, editorOnlyKeys];
const textProps: typeof textInput.$props = { modelValue: 'text', maxLength: 100, inputMode: 'url', enterKeyHint: 'go', spellCheck: false, autoCapitalize: 'none', autoCorrect: 'off' };
for (const type of ['text', 'email', 'password', 'search', 'tel', 'url'] as const satisfies ReadonlyArray<DrInputType>) {
  const props: typeof textInput.$props = { modelValue: '', type };
  void props;
}
// @ts-expect-error Checked state is not a text input model.
const checkboxInput: typeof textInput.$props = { modelValue: '', type: 'checkbox' };
// @ts-expect-error File selection is not a text input model.
const fileInput: typeof textInput.$props = { modelValue: '', type: 'file' };
// @ts-expect-error Numeric editing has a dedicated component.
const nativeNumberInput: typeof textInput.$props = { modelValue: '', type: 'number' };
void [checkboxInput, fileInput, nativeNumberInput];
for (const autocomplete of ['on', 'off', 'email', 'one-time-code', 'username webauthn', 'section-checkout shipping street-address']) {
  const props: typeof textInput.$props = { modelValue: '', autocomplete };
  void props;
}
textInput.$emit('focus', new FocusEvent('focus'));
textInput.$emit('limitExceeded', 100);
// @ts-expect-error Focus events retain the native FocusEvent payload.
textInput.$emit('focus', 'invalid');
// @ts-expect-error The native inputmode union rejects unknown keyboard modes.
const invalidInputMode: typeof textInput.$props = { modelValue: '', inputMode: 'digits' };
// @ts-expect-error The native enterkeyhint union rejects unknown actions.
const invalidEnterKeyHint: typeof textInput.$props = { modelValue: '', enterKeyHint: 'submit' };
void [invalidInputMode, invalidEnterKeyHint];
textInput.focus({ preventScroll: true });
textInput.setCaretToEnd();
textInput.$emit('update:modelValue', 'next');
// @ts-expect-error Text models must remain strings.
const invalidText: typeof textInput.$props = { modelValue: 123 };

declare const numberInput: InstanceType<typeof DrInputNumber>;
declare const maskedInput: InstanceType<typeof DrMaskedInput>;
const masks = ['000-000', { mask: 'HH-0000', definitions: { H: /[A-F0-9]/ } }, { mask: /^\d*$/ }, { mask: 'code', blocks: { code: { mask: '0', repeat: [1, 30] } } }, { mask: Number, scale: 2 }, { mask: Date }, { mask: (value: string) => /^\d*$/.test(value) }, { mask: [{ mask: '00' }, { mask: 'aa' }] }] satisfies ReadonlyArray<DrMask>;
const maskedProps: typeof maskedInput.$props = { modelValue: '123456', mask: masks[0], inputMode: 'numeric', enterKeyHint: 'done', autocomplete: 'one-time-code', spellCheck: false };
maskedInput.$emit('focus', new FocusEvent('focus'));
maskedInput.$emit('update:modelValue', '123');
for (const status of ['empty', 'incomplete', 'valid'] as const satisfies ReadonlyArray<DrMaskedInputStatus>) {
  maskedInput.$emit('update:status', status);
}
maskedInput.focus({ preventScroll: true });
maskedInput.setCaretToEnd();
// @ts-expect-error Masked string models must not accept numbers.
maskedInput.$emit('update:modelValue', 42);
// @ts-expect-error A configuration must identify its mask.
const invalidMask: DrMask = {};
// @ts-expect-error Number scale must be numeric.
const invalidScale: DrMask = { mask: Number, scale: 'two' };
// @ts-expect-error Repeat bounds are a pair of numbers.
const invalidRepeat: DrMask = { mask: 'code', blocks: { code: { mask: '0', repeat: [1, '30'] } } };
void [invalidScale, invalidRepeat];
const numberProps: typeof numberInput.$props = { modelValue: 42, min: 0, max: 100, step: 2, autocomplete: 'transaction-amount', inputMode: 'text', enterKeyHint: 'next' };
numberInput.$emit('focus', new FocusEvent('focus'));
for (const status of ['empty', 'incomplete', 'invalid', 'out-of-range', 'valid'] as const satisfies ReadonlyArray<DrInputNumberStatus>) {
  numberInput.$emit('update:status', status);
}
// @ts-expect-error Number statuses must retain their public union.
numberInput.$emit('update:status', 'unknown');
numberInput.$emit('update:modelValue', null);
// @ts-expect-error Number models must not accept strings.
numberInput.$emit('update:modelValue', '42');
declare const timeInput: InstanceType<typeof DrInputTime>;
const timeProps: typeof timeInput.$props = { modelValue: null, smallestUnit: 'nanosecond', inputMode: 'text', enterKeyHint: 'next', autocomplete: 'off' };
timeInput.$emit('focus', new FocusEvent('focus'));
// @ts-expect-error Time models must not accept strings.
timeInput.$emit('update:modelValue', '12:34');
declare const date: Temporal.PlainDate | null;
const dateProps: typeof dateInput.$props = { modelValue: date, inputMode: 'numeric', enterKeyHint: 'done', autocomplete: 'bday' };
dateInput.$emit('focus', new FocusEvent('focus'));

for (const ariaInvalid of [true, false, undefined]) {
  const aria = { ariaInvalid };
  const textAria: NonNullable<typeof textInput.$props.aria> = { ...aria, role: undefined } satisfies DrInputAria;
  const numberAria: NonNullable<typeof numberInput.$props.aria> = aria satisfies DrInputNumberAria;
  const dateAria: NonNullable<typeof dateInput.$props.aria> = aria satisfies DrInputDateAria;
  const timeAria: NonNullable<typeof timeInput.$props.aria> = aria satisfies DrInputTimeAria;
  const maskedAria: NonNullable<typeof maskedInput.$props.aria> = aria;
  void [textAria, numberAria, dateAria, timeAria, maskedAria];
}
// @ts-expect-error ARIA invalid overrides must be boolean, not string tokens.
const invalidAria: NonNullable<typeof textInput.$props.aria> = { ariaInvalid: 'true' };
void invalidAria;

dateInput.$emit('update:modelValue', date);
// @ts-expect-error Date models must not accept strings.
const invalidDateProps: typeof dateInput.$props = { modelValue: 'invalid' };
// @ts-expect-error Date update events must retain their model type.
dateInput.$emit('update:modelValue', 'invalid');

declare const textarea: InstanceType<typeof DrTextarea>;
const textareaProps: typeof textarea.$props = { modelValue: 'text', maxLength: 50, inputMode: 'text', enterKeyHint: 'enter', spellCheck: 'false', autoCapitalize: 'none', autoCorrect: 'off' };

textarea.$emit('focus', new FocusEvent('focus'));
textarea.$emit('update:modelValue', 'next');
textarea.$emit('limitExceeded', 50);

const forwardedProps = [
  { id: undefined, aria: undefined, focusRing: undefined } satisfies typeof button.$props,
  { modelValue: false, title: 'Notice', aria: undefined } satisfies typeof dialog.$props,
  { aria: undefined } satisfies typeof output.$props,
  { modelValue: '', aria: undefined } satisfies typeof textarea.$props,
  { modelValue: '', aria: { clearButtonAriaLabel: undefined } satisfies DrTextareaAria } satisfies typeof textarea.$props,
  { modelValue: '', type: undefined, labelPosition: undefined, state: undefined, autocomplete: undefined } satisfies typeof textInput.$props,
  { modelValue: null, step: undefined } satisfies typeof numberInput.$props,
  { modelValue: null, smallestUnit: undefined } satisfies typeof timeInput.$props,
  { modelValue: '', rows: undefined } satisfies typeof textarea.$props,
];

textarea.focus();
textarea.focus({ preventScroll: true });
// @ts-expect-error Exposed focus must retain its typed options.
textarea.focus('invalid');

const useToast: () => DrToastService = useDrToast;
declare const toast: DrToastService;
const variant: DrToastVariant = 'error';
const toastOptions: DrToastOptions = { variant, message: 'Typed toast' };
const variantOptions: DrToastVariantOptions = { title: 'Title', message: 'Typed variant', duration: 1000 };
const toastId: number = toast.info({ message: 'Typed consumer' });
const controls = useControlsState({ controls: { date: {} }, isValid: () => true });
const disabled: boolean = controls.controls.date.disabled;
const iconProps: InstanceType<typeof DrCloseIcon>['$props'] = { size: 16 };

const language: DrLanguage = 'ru';
const locale: DrLocale = 'en-GB';
const key: DrMessageKey = 'input.clearNamed';
const request: DrTranslationRequest = { language, key, params: { label: 'Email' } };
const translate: DrTranslateOverride = (request) => {
  if (request.key === 'input.clearNamed') {
    const label: string = request.params.label;
    // @ts-expect-error The narrowed parameters expose only the known names.
    request.params.name;
    return `Reset ${label}`;
  }
  if (request.key === 'dialog.close') {
    const absent: undefined = request.params;
    // @ts-expect-error Parameterless messages cannot supply a label.
    const unexpected: { label: string } = request.params;
    void [absent, unexpected];
    return request.language === 'en' ? 'Dismiss' : undefined;
  }
  return undefined;
};
const destructured: DrTranslateOverride = ({ key, params }) => key === 'input.clearNamed' ? params.label : undefined;
const config: DrConfigProviderProps = { language, locale, translate };
const providerProps: InstanceType<typeof DrConfigProvider>['$props'] = config;
const frontProps: DrFrontProviderProps = { ...config, backgroundRoot: null };
const frontComponentProps: InstanceType<typeof DrFrontProvider>['$props'] = frontProps;
const emptyFrontProps: DrFrontProviderProps = {};
const emptyFrontComponentProps: InstanceType<typeof DrFrontProvider>['$props'] = {};
const undefinedRoot: DrFrontProviderProps = { backgroundRoot: undefined };
const undefinedComponentRoot: InstanceType<typeof DrFrontProvider>['$props'] = undefinedRoot;
// @ts-expect-error The SFC declarations retain the inherited DOM element type.
const invalidRoot: InstanceType<typeof DrFrontProvider>['$props'] = { backgroundRoot: 'body' };
translate(request);
translate({ language: 'en', key: 'dialog.close' });
// @ts-expect-error Unsupported languages are not public extensions.
const badLanguage: DrLanguage = 'de';
// @ts-expect-error Locale support is explicit, not every Intl locale.
const badLocale: DrLocale = 'en-AU';
// @ts-expect-error Provider component declarations retain the language union.
const badProvider: InstanceType<typeof DrConfigProvider>['$props'] = { language: 'de' };
// @ts-expect-error Unknown request keys are rejected.
translate({ language: 'en', key: 'unknown.key' });
// @ts-expect-error Unknown request languages are rejected.
translate({ language: 'de', key: 'dialog.close' });
// @ts-expect-error Parameterized messages require params.
translate({ language: 'en', key: 'input.clearNamed' });
// @ts-expect-error Parameter types follow the English function signature.
translate({ language: 'en', key: 'input.clearNamed', params: { label: 42 } });
// @ts-expect-error Parameterless messages must not have an artificial params object.
translate({ language: 'en', key: 'dialog.close', params: {} });
// @ts-expect-error Additional parameter names are rejected.
translate({ language: 'en', key: 'input.clearNamed', params: { label: 'Email', extra: 'value' } });
// @ts-expect-error Only a string or undefined may be returned.
const badTranslate: DrTranslateOverride = () => null;

void [forwardedProps, frontComponentProps, emptyFrontProps, emptyFrontComponentProps, undefinedComponentRoot, invalidRoot, destructured, providerProps, badLanguage, badLocale, badProvider, badTranslate, useToast, toastOptions, variantOptions, buttonProps, textProps, invalidText, maskedProps, invalidMask, numberProps, timeProps, dateProps, invalidDateProps, textareaProps, toastId, disabled, iconProps];
