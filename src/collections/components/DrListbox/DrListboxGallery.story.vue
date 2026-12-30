<script setup lang="ts">
import { computed, ref, shallowRef, useTemplateRef } from 'vue';
import { cities, formats, reviewers, rooms, topics } from '@/collections/components/DrListbox/config.support';
import { DrChevronDownIcon, DrSearchIcon } from '@/icons';
import { DrButtonBase, DrControl, DrDropdown, DrInputBase, DrListbox, DrSection } from '@/index';
import type { Reviewer } from '@/collections/components/DrListbox/types.support';

defineOptions({ inheritAttrs: false });

const format = ref<string | null>('Planning session');
const people = shallowRef<ReadonlyArray<Reviewer>>(reviewers);
const team = shallowRef<ReadonlyArray<Reviewer>>([reviewers[0], reviewers[1]]);
const summary = computed(() => team.value.map((person) => person.name).join(', '));
const room = ref('Cedar');
const agenda = ref(['Accessibility']);
const city = ref<string>();
const query = ref('');
const browsing = ref(false);
const frame = useTemplateRef<HTMLElement>('frame');
const matches = computed(() => cities.filter((name) => name.toLowerCase().includes(query.value.toLowerCase())));

function resetFormat() {
  format.value = null;
}

function rotatePeople() {
  people.value = people.value.toReversed().map((person) => ({ ...person }));
}

function resetTeam() {
  team.value = [reviewers[0]];
}

function isUnavailable(person: Reviewer) {
  return person.owner === true || person.away === true;
}

function handleInput(event: InputEvent) {
  if (!event.isComposing) {
    browsing.value = true;
  }
}

function handleCity(value: string) {
  query.value = value;
  city.value = value;
}
</script>

<template>
  <div class="GalleryExample DrListboxGallery">
    <div class="GalleryExample__grid">
      <DrSection
        title="Session format"
        class="GalleryExample__panel"
      >
        <span class="DrListboxGallery__hint">Move with the arrow keys. Press Enter or Space to select a format.</span>

        <DrListbox
          v-model="format"
          class="DrListboxGallery__list"
          :items="formats"
          :aria="{ ariaLabel: 'Session format' }"
        />

        <div class="GalleryExample__row">
          <DrButtonBase
            variant="outline"
            size="small"
            @click="resetFormat"
          >Clear format</DrButtonBase>

          <span class="GalleryExample__output">{{ format ?? 'No format selected' }}</span>
        </div>
      </DrSection>

      <DrSection
        title="Review team"
        class="GalleryExample__panel"
      >
        <span class="DrListboxGallery__hint">
          Choose up to three people, including the owner. People who are away are unavailable.
        </span>

        <DrListbox
          v-model="team"
          class="DrListboxGallery__list"
          mode="multiple"
          :items="people"
          :item-key="person => person.id"
          :item-disabled="isUnavailable"
          :group-by="person => person.team"
          :max="3"
          :aria="{ ariaLabel: 'Review team' }"
        >
          <template #group="{ group, count }">
            {{ group.name }} · {{ count }}
          </template>

          <template #item="{ item }">
            <div class="DrListboxGallery__person">
              <span
                class="DrListboxGallery__avatar"
                aria-hidden="true"
              >{{ item.initials }}</span>

              <span>{{ item.name }}</span>

              <span
                v-if="item.owner"
                class="DrListboxGallery__hint"
              >Owner</span>

              <span
                v-else-if="item.away"
                class="DrListboxGallery__hint"
              >Away</span>
            </div>
          </template>
        </DrListbox>

        <span
          class="GalleryExample__output"
          role="status"
        >{{ team.length }} / 3 · {{ summary }}</span>

        <div class="GalleryExample__row">
          <DrButtonBase
            variant="outline"
            size="small"
            @click="rotatePeople"
          >Reverse &amp; reload</DrButtonBase>

          <DrButtonBase
            variant="ghost"
            size="small"
            @click="resetTeam"
          >Reset team</DrButtonBase>
        </div>
      </DrSection>
    </div>

    <div class="GalleryExample__grid">
      <DrSection
        title="Room and agenda"
        class="GalleryExample__panel"
      >
        <span class="DrListboxGallery__hint">
          Selecting a room closes the panel. Topics stay open for multiple choices.
        </span>

        <div class="GalleryExample__row">
          <DrDropdown
            popup="listbox"
            title="Meeting room"
            :modal-below="560"
          >
            <template #trigger="{ native }">
              <DrButtonBase
                :ref="native.ref"
                :aria="native.aria"
                @click="native.onClick"
                @keydown="native.onKeydown"
              >
                Room · {{ room }}
                <DrChevronDownIcon :size="16" />
              </DrButtonBase>
            </template>

            <template #default="{ connection }">
              <DrListbox
                v-model="room"
                :items="rooms"
                :connection="connection"
                :aria="{ ariaLabel: 'Meeting room' }"
              />
            </template>
          </DrDropdown>

          <DrDropdown
            popup="listbox"
            title="Topics"
            :modal-below="560"
          >
            <template #trigger="{ native }">
              <DrButtonBase
                :ref="native.ref"
                variant="outline"
                :aria="native.aria"
                @click="native.onClick"
                @keydown="native.onKeydown"
              >
                Topics · {{ agenda.length }}
                <DrChevronDownIcon :size="16" />
              </DrButtonBase>
            </template>

            <template #default="{ connection }">
              <DrListbox
                v-model="agenda"
                mode="multiple"
                :items="topics"
                :connection="connection"
                :aria="{ ariaLabel: 'Topics' }"
              />
            </template>
          </DrDropdown>
        </div>

        <span class="GalleryExample__output">{{ agenda.join(', ') || 'No topics' }}</span>

        <span class="DrListboxGallery__hint">On small screens both lists open in a dialog.</span>
      </DrSection>

      <DrSection
        title="Office location"
        class="GalleryExample__panel"
      >
        <DrDropdown
          v-model:open="browsing"
          popup="listbox"
          combobox="editable"
          width="anchor"
          :anchor="frame"
        >
          <template #trigger="{ native }">
            <DrControl
              message="Type to filter or use the arrow keys. Press Enter to choose."
              bordered
            >
              <template #label>Find a city</template>

              <template #default="field">
                <div
                  ref="frame"
                  class="DrListboxGallery__frame"
                >
                  <DrInputBase
                    :id="field.id"
                    :ref="native.ref"
                    v-model="query"
                    placeholder="Search cities"
                    autocomplete="off"
                    :aria="{ ...native.aria, ariaDescribedBy: field.describedBy }"
                    @input="handleInput"
                    @click="native.onClick"
                    @keydown="native.onKeydown"
                    @compositionstart="native.onCompositionstart"
                    @compositionend="native.onCompositionend"
                  >
                    <template #start>
                      <DrSearchIcon :size="18" />
                    </template>
                  </DrInputBase>
                </div>
              </template>
            </DrControl>
          </template>

          <template #default="{ connection }">
            <DrListbox
              :model-value="city"
              :items="matches"
              :connection="connection"
              :aria="{ ariaLabel: 'Matching cities' }"
              @update:model-value="handleCity"
            />
          </template>
        </DrDropdown>

        <span class="GalleryExample__output">Selected city · {{ city ?? 'None' }}</span>
      </DrSection>
    </div>
  </div>
</template>

<style scoped>
  .DrListboxGallery__list {
    border: 1px solid var(--dr-color-border-primary);
  }

  .DrListboxGallery__hint {
    color: var(--dr-color-text-secondary);
    font-size: var(--dr-font-size-small);
    line-height: 1.5;
  }

  .DrListboxGallery__person {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--dr-space-small);
  }

  .DrListboxGallery__avatar {
    display: inline-grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background-color: var(--dr-color-background-base);
    font-size: var(--dr-font-size-small);
    font-weight: 600;
  }

  .DrListboxGallery__frame {
    display: flex;
    flex: 1;
    min-width: 0;
  }
</style>
