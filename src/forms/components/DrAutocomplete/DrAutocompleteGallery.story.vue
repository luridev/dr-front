<script setup lang="ts">
import { ref, shallowRef, useTemplateRef } from 'vue';
import { cities } from '@/collections/components/DrListbox/config.support';
import { airports } from '@/forms/components/DrAutocomplete/config.support';
import { timeZones } from '@/forms/components/DrSelect/config.support';
import { DrSearchIcon } from '@/icons';
import { DrAutocomplete, DrButtonBase, DrSection } from '@/index';
import type { DrAutocompleteExposed } from '@/index';

defineOptions({ inheritAttrs: false });

const destination = ref('');
const airport = ref('');
const directory = shallowRef<ReadonlyArray<typeof airports[number]>>(airports);
const timeZone = ref('');
const meetingPoint = ref('Studio 12');
const confirmed = ref('London');
const unavailable = ref('Oslo');
const airportField = useTemplateRef<DrAutocompleteExposed>('airportField');

function searchAirport(item: typeof airports[number], query: string) {
  const term = query.toLowerCase();

  return [item.code, item.city, item.name].some((part) => part.toLowerCase().includes(term));
}

function useAddress() {
  destination.value = 'Studio 12, South Bank';
}

function switchDirectory() {
  directory.value = directory.value === airports ? airports.filter((item) => !item.closed) : airports;
  airportField.value?.focus({ preventScroll: true });
}
</script>

<template>
  <div class="GalleryExample DrAutocompleteGallery">
    <div class="GalleryExample__grid">
      <DrSection
        title="Trip planner"
        class="GalleryExample__panel"
      >
        <DrAutocomplete
          v-model="destination"
          label="Destination"
          placeholder="Type a city or a custom stop"
          message="Use ↑ and ↓ to browse, then Enter to choose. You can also keep your own text."
          :items="cities"
          :item-text="String"
          clearable
        />

        <output
          aria-label="Destination text"
          class="GalleryExample__output"
        >Stop · {{ destination || 'No destination' }}</output>

        <DrButtonBase
          size="small"
          variant="outline"
          @click="useAddress"
        >Use a custom address</DrButtonBase>
      </DrSection>

      <DrSection
        title="Airport directory"
        class="GalleryExample__panel"
      >
        <DrAutocomplete
          ref="airportField"
          v-model="airport"
          label="Arrival airport"
          placeholder="City, airport or code"
          message="Try London, Haneda or CDG. Confirm an airport to insert its code."
          :items="directory"
          :item-key="item => item.code"
          :item-text="item => item.code"
          :item-disabled="item => item.closed"
          :search="searchAirport"
        >
          <template #start>
            <DrSearchIcon
              class="DrAutocompleteGallery__search"
              :size="18"
            />
          </template>

          <template #item="{ item, disabled }">
            <div class="DrAutocompleteGallery__airport">
              <strong>{{ item.code }}</strong>

              <span>
                {{ item.city }}
                <span class="DrAutocompleteGallery__detail">{{ item.name }}{{ disabled ? ' · Closed' : '' }}</span>
              </span>
            </div>
          </template>
        </DrAutocomplete>

        <output
          aria-label="Arrival text"
          class="GalleryExample__output"
        >Arrival · {{ airport || 'No airport' }}</output>

        <DrButtonBase
          size="small"
          variant="outline"
          @click="switchDirectory"
        >{{ directory === airports ? 'Hide closed airports' : 'Show all airports' }}</DrButtonBase>
      </DrSection>
    </div>

    <div class="GalleryExample__grid">
      <DrSection
        title="Local time"
        class="GalleryExample__panel"
      >
        <DrAutocomplete
          v-model="timeZone"
          label="Time zone"
          placeholder="Try Europe/ or Tokyo"
          :items="timeZones"
          :item-text="String"
        />

        <output
          aria-label="Time zone text"
          class="GalleryExample__output"
        >{{ timeZone || `${timeZones.length} time zones` }}</output>
      </DrSection>

      <DrSection
        title="Field states"
        class="GalleryExample__panel"
      >
        <DrAutocomplete
          v-model="meetingPoint"
          label="Meeting point"
          state="error"
          message="Add the street and building number."
          :items="cities"
          :item-text="String"
        />

        <DrAutocomplete
          v-model="confirmed"
          label="Confirmed stop"
          :items="cities"
          :item-text="String"
          readonly
        />

        <DrAutocomplete
          v-model="unavailable"
          label="Previous stop"
          :items="cities"
          :item-text="String"
          disabled
        />
      </DrSection>
    </div>
  </div>
</template>

<style scoped>
  .DrAutocompleteGallery__search {
    margin-inline-start: var(--dr-space-medium);
    color: var(--dr-color-text-secondary);
  }

  .DrAutocompleteGallery__airport {
    display: flex;
    align-items: center;
    gap: var(--dr-space-medium);
  }

  .DrAutocompleteGallery__detail {
    display: block;
    font-size: var(--dr-font-size-small);
    color: var(--dr-color-text-secondary);
  }
</style>
