<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import { reviewers, topics } from '@/collections/components/DrListbox/config.support';
import { timeZones } from '@/forms/components/DrSelect/config.support';
import { DrButtonBase, DrSection, DrSelect } from '@/index';
import type { Reviewer } from '@/collections/components/DrListbox/types.support';

defineOptions({ inheritAttrs: false });

const agenda = ref(['Accessibility', 'Content']);
const people = shallowRef<ReadonlyArray<Reviewer>>(reviewers);
const team = shallowRef<ReadonlyArray<Reviewer>>([reviewers[0], reviewers[1]]);
const contact = shallowRef<Reviewer | undefined>(reviewers[2]);
const zones = ref(['Europe/London', 'Asia/Tokyo']);
const limit = ref(3);
const limitLabel = computed(() => `${team.value.length} of ${limit.value} seats filled. The owner keeps a seat.`);

function unavailable(person: Reviewer) {
  return person.owner === true || person.away === true;
}

function reload() {
  people.value = people.value.toReversed().map((person) => ({
    ...person,
    away: person.id === reviewers[1].id ? person.away !== true : person.away === true,
  }));
}

function resetTeam() {
  team.value = [reviewers[0], reviewers[1]];
}

function changeLimit() {
  limit.value = limit.value === 3 ? 2 : 3;
}

function selectAllZones() {
  zones.value = [...timeZones];
}
</script>

<template>
  <div class="GalleryExample DrSelectMultipleGallery">
    <div class="GalleryExample__grid">
      <DrSection
        title="Review agenda"
        class="GalleryExample__panel"
      >
        <DrSelect
          v-model="agenda"
          mode="multiple"
          label="Topics"
          placeholder="Choose topics"
          :items="topics"
          clearable
        />

        <span class="DrSelectMultipleGallery__hint">
          Enter or Space toggles a topic. Escape closes the list and keeps your changes.
        </span>

        <output
          aria-label="Selected topics"
          class="GalleryExample__output"
        >{{ agenda.length }} selected</output>
      </DrSection>

      <DrSection
        title="Review team"
        class="GalleryExample__panel"
      >
        <DrSelect
          v-model="team"
          label="Participants"
          mode="multiple"
          :items="people"
          :item-key="person => person.id"
          :item-disabled="unavailable"
          :max="limit"
          :message="limitLabel"
          clearable
        >
          <template #item="{ item }">
            <span class="DrSelectMultipleGallery__name">{{ item.name }}</span>

            <span
              v-if="item.owner"
              class="DrSelectMultipleGallery__hint"
            > (owner)</span>

            <span
              v-else-if="item.away"
              class="DrSelectMultipleGallery__hint"
            > (away)</span>
          </template>
        </DrSelect>

        <div class="GalleryExample__row">
          <DrButtonBase
            size="small"
            variant="outline"
            @click="changeLimit"
          >
            Set limit to {{ limit === 3 ? 2 : 3 }}
          </DrButtonBase>

          <DrButtonBase
            size="small"
            variant="outline"
            @click="resetTeam"
          >Reset team</DrButtonBase>
        </div>
      </DrSection>
    </div>

    <div class="GalleryExample__grid">
      <DrSection
        title="Meeting times"
        class="GalleryExample__panel"
      >
        <DrSelect
          v-model="zones"
          label="Time zones"
          placeholder="Choose time zones"
          mode="multiple"
          :items="timeZones"
          clearable
        >
          <template #value="{ items }">{{ items.length }} of {{ timeZones.length }} selected</template>
        </DrSelect>

        <div class="GalleryExample__row">
          <DrButtonBase
            size="small"
            variant="outline"
            @click="selectAllZones"
          >Select all zones</DrButtonBase>
        </div>
      </DrSection>

      <DrSection
        title="Single selection"
        class="GalleryExample__panel"
      >
        <DrSelect
          v-model="contact"
          label="Contact"
          placeholder="Choose a contact"
          :items="people"
          :item-key="person => person.id"
          :item-disabled="unavailable"
          clearable
        >
          <template #item="{ item }">{{ item.name }} · {{ item.team.name }}</template>

          <template #value="{ item }">{{ item.name }}</template>
        </DrSelect>

        <div class="GalleryExample__row">
          <DrButtonBase
            size="small"
            variant="outline"
            @click="reload"
          >Reload people</DrButtonBase>
        </div>

        <span class="DrSelectMultipleGallery__hint">
          Reload reverses both people lists and changes Sam’s availability. Selections follow the person’s ID.
        </span>
      </DrSection>
    </div>
  </div>
</template>

<style scoped>
  .DrSelectMultipleGallery__hint {
    color: var(--dr-color-text-secondary);
    font-size: var(--dr-font-size-small);
  }

  .DrSelectMultipleGallery__name {
    font-weight: 600;
  }
</style>
