<script setup lang="ts">
import { DrConfigProvider, DrButton, DrIconButton, DrDialog, DrOutput, DrInput, DrInputDate, DrInputNumber, DrInputTime, DrMaskedInput, useDrToast, useControlsState } from '@protoapps/dr-front';
import type { DrInputAria, DrLocale, DrTranslateOverride, DrMask, DrMaskedInputStatus, DrInputNumberStatus } from '@protoapps/dr-front';
import { DrPlusIcon } from '@protoapps/dr-front/icons';
import { DrControl, DrInputBase, type DrInputBaseExposed } from '@protoapps/dr-front';
import { DrButtonBase, DrDropdown, type DrDropdownExposed } from '@protoapps/dr-front';
import { reactive, ref, useTemplateRef } from 'vue';

defineOptions({ inheritAttrs: false });

const toast = useDrToast();
const temporalAria = reactive<DrInputAria>({
  ariaInvalid: true, clearButtonAriaLabel: 'Clear temporal field', role: 'spinbutton',
  ariaValueMin: 0, ariaValueMax: 60, ariaValueNow: 7, ariaValueText: 'Seven',
});

const dialogOpen = ref(false);
const panelOpen = ref(false);
const panel = useTemplateRef<DrDropdownExposed>('panel');
const done = useTemplateRef<HTMLButtonElement>('done');
const text = ref('Package text');
const editor = useTemplateRef<DrInputBaseExposed>('editor');
const date = ref<Temporal.PlainDate | null>(Temporal.PlainDate.from('2026-12-31'));
const time = ref<Temporal.PlainTime | null>(Temporal.PlainTime.from('23:45:56.123456789'));
const number = ref<number | null>(1234567);
const numberStatus = ref<DrInputNumberStatus>('empty');
const locale = ref<DrLocale>('en-US');
const updates = ref(0);
const code = ref('001234');
const digits = ref('001234');
const digitsMask = { mask: /^\d*$/ } satisfies DrMask;
const repeatMask = { mask: 'code', blocks: { code: { mask: '0', repeat: [1, 30] } } } satisfies DrMask;
const repeated = ref('123');
const nativeNumber = ref('1');
const nativeNumberMask = { mask: Number, min: 5 } satisfies DrMask;
const nativeNumberUpdates = ref(0);
const status = ref<DrMaskedInputStatus>('empty');
const serialMask = { mask: 'HH-0000', definitions: { H: /[A-F0-9]/ } } as const satisfies DrMask;
const serial = ref('AB1234');
const controlsState = useControlsState({ controls: { date: {} }, isValid: () => date.value != null });
const translate: DrTranslateOverride = ({ language, key, params }) => language === 'ru' && key === 'input.clearNamed'
  ? `Стереть ${params.label}`
  : undefined;

function updateTemporalAria() {
  temporalAria.ariaInvalid = false;
  temporalAria.clearButtonAriaLabel = 'Reset temporal field';
  temporalAria.role = 'slider';
  temporalAria.ariaValueNow = 8;
}

function setNativeNumber() {
  nativeNumber.value = '2';
}

function showFeedback() {
  toast.info({ message: 'Package consumer notification' });
}
</script>

<template>
  <DrDropdown ref="panel" v-model:open="panelOpen" :modal-below="560">
    <template #trigger="{ native }">
      <DrButtonBase :ref="native.ref" :aria="native.aria" @click="native.onClick" @keydown="native.onKeydown">
        Package options
      </DrButtonBase>
    </template>
    <template #default="{ close, modal }">
      <button type="button" @click="close">{{ modal ? 'Apply on mobile' : 'Apply options' }}</button>
    </template>
  </DrDropdown>
  <button type="button" @click="panel?.show()">Show package options</button>
  <DrButton
    title="Review the package dialog"
    :tabindex="0"
    :aria="{ ariaControls: 'package-dialog', ariaExpanded: dialogOpen, ariaHasPopup: 'dialog' }"
    @click="dialogOpen = true"
  >Open package dialog</DrButton>
  <DrDialog v-model="dialogOpen" id="package-dialog" title="Package dialog" :aria="{ role: 'alertdialog' }" mode="explicit" description="Installed Vue template" :initial-focus="() => done">
    <template #footer><button ref="done" @click="dialogOpen = false">Done</button></template>
  </DrDialog>
  <label>Locale <select v-model="locale"><option>en-US</option><option>ru-RU</option><option>en-GB</option></select></label>
  <DrConfigProvider :translate="translate" :locale="locale">
    <DrIconButton id="feedback" title="Feedback" focus-ring="inside" @click="showFeedback"><DrPlusIcon class="feedback-icon" :size="20" /></DrIconButton>
    <DrInput v-model.trim="text" label="Text" :aria="{ ariaInvalid: true, ariaDescribedBy: 'text-hint' }" />
    <span id="text-hint">Shared value</span>
    <DrControl bordered message="Edit the shared text">
      <template #label>Editor</template>
      <template #default="field">
        <DrInputBase ref="editor" v-model.trim="text" :id="field.id" :aria="{ ariaDescribedBy: field.describedBy }">
          <template #end="{ inputId }">
            <button type="button" :aria-controls="inputId" @click="editor?.focus({ preventScroll: true })">Focus editor</button>
          </template>
        </DrInputBase>
      </template>
    </DrControl>
    <DrInputDate v-model="date" label="Date" :aria="temporalAria" :disabled="controlsState.controls.date.disabled" @update:model-value="updates += 1" />
    <DrInputTime v-model="time" label="Time" state="error" :aria="temporalAria" @update:model-value="updates += 1" />
    <DrInputNumber v-model="number" label="Number" :min="1" :max="10" :aria="{ ariaInvalid: false }" @update:model-value="updates += 1" @update:status="numberStatus = $event" />
    <DrMaskedInput v-model="code" mask="000-000" label="Code" :aria="{ ariaInvalid: true }" @update:status="status = $event" />
    <DrMaskedInput v-model="digits" :mask="digitsMask" label="Digits" />
    <DrMaskedInput v-model="serial" :mask="serialMask" label="Serial" />
    <DrMaskedInput v-model="repeated" :mask="repeatMask" label="Repeated" />
    <DrMaskedInput v-model="nativeNumber" :mask="nativeNumberMask" label="Native number" @update:model-value="nativeNumberUpdates += 1" />
    <button @click="setNativeNumber">Set native number</button>
    <output id="native-number-model">{{ nativeNumber }}</output>
    <output id="native-number-updates">{{ nativeNumberUpdates }}</output>
    <output id="masked-models">{{ code }}|{{ digits }}|{{ serial }}|{{ repeated }}</output>
    <span>{{ status }}</span>
    <button @click="updateTemporalAria">Update field ARIA</button>
    <DrOutput :aria="{ ariaLabel: 'Temporal models' }">{{ date }}|{{ time }}|{{ number }}</DrOutput>
    <output id="updates">{{ updates }}</output>
    <output id="number-status">{{ numberStatus }}</output>
  </DrConfigProvider>
</template>
