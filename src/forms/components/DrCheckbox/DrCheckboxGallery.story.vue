<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { DrButton, DrCheckbox, DrCheckboxBase, DrSection } from '@/index';
import type { DrCheckboxGalleryProps } from '@/forms/components/DrCheckbox/types.support';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrCheckboxGalleryProps>(), {
  externalConsent: undefined,
});

const notifications = ref(true);
const consent = ref(false);
const consentState = computed(() => (consent.value ? 'normal' : 'error'));
const consentMessage = computed(() => (consent.value ? 'Accepted' : 'Required'));
const consentUpdates = ref(0);

const mixed = ref([
  { name: 'Email', checked: false, disabled: false },
  { name: 'Push', checked: true, disabled: false },
  { name: 'SMS', checked: false, disabled: true },
  { name: 'In-app', checked: true, disabled: true },
]);

const folders = ref([
  { name: 'Documents', selected: true },
  { name: 'Photos', selected: false },
  { name: 'Videos', selected: false },
]);

const selectedCount = computed(() => folders.value.filter((folder) => folder.selected).length);
const allSelected = computed(() => selectedCount.value === folders.value.length);
const partiallySelected = computed(() => selectedCount.value > 0 && !allSelected.value);
const compactView = ref(true);

function toggleCompactView() {
  compactView.value = !compactView.value;
}

function setAll(selected: boolean) {
  for (const folder of folders.value) {
    folder.selected = selected;
  }
}

function handleConsent(value: boolean) {
  consentUpdates.value += 1;

  if (!props.rejectConsent) {
    consent.value = value;
  }
}

watch(() => props.externalConsent, (value) => {
  if (value !== undefined) {
    consent.value = value;
  }
}, { immediate: true });
</script>

<template>
  <div class="GalleryExample__grid DrCheckboxGallery">
    <DrSection title="Standard states">
      <div class="DrCheckboxGallery__states">
        <DrCheckbox
          v-model="notifications"
          label="Notifications"
        />

        <DrCheckbox
          :model-value="consent"
          :state="consentState"
          :message="consentMessage"
          :disabled="props.disabled"
          :indeterminate="props.indeterminate"
          @update:model-value="handleConsent"
        >
          <template #label>Accept <strong>terms</strong></template>
        </DrCheckbox>

        <DrCheckbox
          :model-value="false"
          label="Disabled off"
          disabled
        />

        <DrCheckbox
          model-value
          label="Disabled on"
          disabled
        />
      </div>

      <p
        class="GalleryExample__output"
        :data-updates="consentUpdates"
      >
        Notifications: {{ notifications ? 'on' : 'off' }} · Terms: {{ consent ? 'accepted' : 'pending' }}
      </p>
    </DrSection>

    <DrSection title="Indeterminate">
      <div class="DrCheckboxGallery__states">
        <DrCheckbox
          v-for="item in mixed"
          :key="item.name"
          v-model="item.checked"
          :label="item.name"
          :message="`checked = ${item.checked}`"
          :disabled="item.disabled"
          indeterminate
        />
      </div>

      <span>Toggle Email or Push to change the value while keeping the dash.</span>
    </DrSection>

    <DrSection title="Folder selection">
      <template #actions>
        <output aria-label="Selected folders">{{ selectedCount }} of {{ folders.length }}</output>
      </template>

      <div>
        <DrCheckbox
          :model-value="allSelected"
          :indeterminate="partiallySelected"
          label="Select all"
          @update:model-value="setAll"
        />

        <div class="DrCheckboxGallery__folders">
          <DrCheckbox
            v-for="folder in folders"
            :key="folder.name"
            v-model="folder.selected"
            :label="folder.name"
          />
        </div>
      </div>
    </DrSection>

    <DrSection title="DrCheckboxBase">
      <div class="GalleryExample__row">
        <span class="DrCheckboxGallery__sample"><DrCheckboxBase /> Off</span>

        <span class="DrCheckboxGallery__sample"><DrCheckboxBase checked /> On</span>

        <span class="DrCheckboxGallery__sample"><DrCheckboxBase indeterminate /> Mixed</span>

        <span class="DrCheckboxGallery__sample">
          <DrCheckboxBase
            checked
            disabled
          /> Disabled
        </span>
      </div>

      <DrButton
        :aria="{ ariaPressed: compactView }"
        @click="toggleCompactView"
      >
        <DrCheckboxBase :checked="compactView" />
        Compact view
      </DrButton>

      <span>The button handles focus, keyboard input and the pressed state.</span>
    </DrSection>
  </div>
</template>

<style scoped>
  .DrCheckboxGallery {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 28rem), 1fr));
    gap: var(--dr-space-large) 3rem;
  }

  .DrCheckboxGallery__states {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: var(--dr-space-small);
  }

  .DrCheckboxGallery__folders {
    padding-inline-start: var(--dr-space-large);
  }

  .DrCheckboxGallery__sample {
    display: inline-flex;
    align-items: center;
    gap: var(--dr-space-small);
  }
</style>
