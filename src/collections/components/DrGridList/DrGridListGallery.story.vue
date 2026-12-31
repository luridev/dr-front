<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, useTemplateRef } from 'vue';
import { crew, studios } from '@/collections/components/DrGridList/config.support';
import StudioDetails from '@/collections/components/DrGridList/DrGridListGallery/StudioDetails/StudioDetails.story.vue';
import { DrChevronDownIcon, DrSearchIcon, DrSettingsIcon } from '@/icons';
import { DrButtonBase, DrControl, DrDropdown, DrGridList, DrIconButton, DrInputBase, DrSection } from '@/index';
import type { CrewMember, Studio } from '@/collections/components/DrGridList/types.support';
import type { DrGridListExposed } from '@/index';

defineOptions({ inheritAttrs: false });

const studio = shallowRef<Studio | undefined>(studios[0]);
const selected = shallowRef<ReadonlyArray<CrewMember>>([crew[0], crew[2]]);
const filter = ref('');

const filtered = computed<ReadonlyArray<CrewMember>>(() =>
  crew.filter((member) => member.name.toLowerCase().includes(filter.value.toLowerCase())),
);

const summary = computed(() => selected.value.map((member) => member.name).join(', '));
const venue = shallowRef<Studio | null>(null);
const picker = useTemplateRef<DrGridListExposed>('picker');
const rooms = shallowRef(studios);
const pinned = shallowRef<Studio>();
const query = ref('');
const browsing = ref(false);
const frame = useTemplateRef<HTMLElement>('frame');
const matches = computed(() => studios.filter((room) => room.name.toLowerCase().includes(query.value.toLowerCase())));
const match = shallowRef<Studio>();

function isBooked(room: Studio) {
  return room.booked === true;
}

function togglePin(room: Studio) {
  pinned.value = pinned.value === room ? undefined : room;
}

function returnToPicker(opener: HTMLElement | null, gridId: string) {
  return opener?.isConnected === true && !opener.matches(':disabled') ? opener : document.getElementById(gridId);
}

function markBooked(room: Studio) {
  rooms.value = rooms.value.map((entry) => entry === room ? { ...entry, booked: true } : entry);
}

async function hideRoom(room: Studio) {
  // Removing the entire row also unmounts its Dropdown. The parent still owns the grid ref.
  const owner = picker.value;
  rooms.value = rooms.value.filter((entry) => entry !== room);
  await nextTick();

  if (owner === picker.value && document.activeElement === document.body) {
    owner?.focus({ preventScroll: true });
  }
}

function restoreRooms() {
  rooms.value = studios;
}

function isAway(member: CrewMember) {
  return member.away === true;
}

function handleInput(event: InputEvent) {
  if (!event.isComposing) {
    browsing.value = true;
  }
}

function handleStudio(room: Studio) {
  match.value = room;
  query.value = room.name;
}
</script>

<template>
  <div class="GalleryExample DrGridListGallery">
    <div class="GalleryExample__grid">
      <DrSection
        title="Studio directory"
        class="GalleryExample__panel"
      >
        <span class="DrGridListGallery__hint">
          Use ↑ and ↓ to skip booked rooms. Enter selects. F2 or → enters the current row.
          Use Tab or ← and → between actions, Escape to return. Pinning a room keeps your selection.
        </span>

        <DrGridList
          v-model="studio"
          class="DrGridListGallery__list"
          :items="studios"
          :item-key="room => room.id"
          :item-disabled="isBooked"
          :group-by="room => room.floor"
          :aria="{ ariaLabel: 'Studio directory' }"
        >
          <template #item="{ item, disabled }">
            <div class="DrGridListGallery__room">
              <span class="DrGridListGallery__name">
                {{ item.name }}
                <span class="DrGridListGallery__hint">{{ item.booked ? 'Booked' : `${item.seats} seats` }}</span>
              </span>

              <StudioDetails
                :studio="item"
                :disabled="disabled"
              />

              <button
                type="button"
                class="DrGridListGallery__pin"
                tabindex="-1"
                :aria-pressed="pinned === item"
                :disabled="disabled"
                @click="() => togglePin(item)"
              >Pin</button>

              <span v-if="disabled">Contact</span>

              <a
                v-else
                href="mailto:studios@example.org"
                tabindex="-1"
              >Contact</a>
            </div>
          </template>
        </DrGridList>

        <span class="GalleryExample__output">
          Selected · {{ studio?.name }} · Pinned · {{ pinned?.name ?? 'None' }}
        </span>
      </DrSection>

      <DrSection
        title="Workshop crew"
        class="GalleryExample__panel"
      >
        <span class="DrGridListGallery__hint">
          Choose up to four people. Space on a team toggles all available matches.
          People who are away keep their place. Filter to narrow a team.
        </span>

        <DrInputBase
          v-model="filter"
          clearable
          placeholder="Filter by name"
          :aria="{ ariaLabel: 'Filter crew' }"
        >
          <template #start>
            <DrSearchIcon :size="18" />
          </template>
        </DrInputBase>

        <DrGridList
          v-model="selected"
          class="DrGridListGallery__list"
          mode="multiple"
          select-groups
          :max="4"
          :items="filtered"
          :item-key="member => member.name"
          :item-disabled="isAway"
          :group-by="member => member.team"
          :aria="{ ariaLabel: 'Workshop crew' }"
        >
          <template #group="{ group, count }">{{ group }} · {{ count }}</template>

          <template #item="{ item }">
            {{ item.name }}
            <span
              v-if="item.away"
              class="DrGridListGallery__hint"
            > · Away</span>
          </template>
        </DrGridList>

        <span
          class="GalleryExample__output"
          role="status"
        >{{ selected.length }} / 4 · {{ summary }}</span>
      </DrSection>
    </div>

    <div class="GalleryExample__grid">
      <DrSection
        title="Room picker"
        class="GalleryExample__panel"
      >
        <span class="DrGridListGallery__hint">
          Use F2 then Tab to reach Equipment. Mark a room as booked or hide it to return focus to
          the list without changing the selection. On small screens the picker opens in a dialog.
        </span>

        <DrDropdown
          popup="grid"
          title="Choose a room"
          :width="380"
          :modal-below="560"
        >
          <template #trigger="{ native }">
            <DrButtonBase
              :ref="native.ref"
              :aria="native.aria"
              @click="native.onClick"
              @keydown="native.onKeydown"
            >
              {{ venue?.name ?? 'Choose a room' }}
              <DrChevronDownIcon :size="16" />
            </DrButtonBase>
          </template>

          <template #default="{ connection }">
            <DrGridList
              ref="picker"
              v-model="venue"
              :items="rooms"
              :item-key="room => room.id"
              :item-disabled="isBooked"
              :connection="connection"
              :aria="{ ariaLabel: 'Available rooms' }"
            >
              <template #item="{ item, disabled }">
                <div class="DrGridListGallery__room">
                  <span class="DrGridListGallery__name">
                    {{ item.name }}
                    <span
                      v-if="item.booked"
                      class="DrGridListGallery__hint"
                    >Booked</span>
                  </span>

                  <StudioDetails
                    :studio="item"
                    :disabled="disabled"
                  />

                  <DrDropdown
                    :title="`Equipment in ${item.name}`"
                    :width="240"
                    :return-focus="opener => returnToPicker(opener, connection.id)"
                  >
                    <template #trigger="{ native }">
                      <DrIconButton
                        :ref="native.ref"
                        :disabled="disabled"
                        :aria="native.aria"
                        :title="`Equipment in ${item.name}`"
                        size="small"
                        @click="native.onClick"
                        @keydown="native.onKeydown"
                      >
                        <DrSettingsIcon :size="16" />
                      </DrIconButton>
                    </template>

                    <template #default="{ close }">
                      <div class="DrGridListGallery__equipment">
                        {{ item.equipment }}
                        <DrButtonBase
                          size="small"
                          @click="close"
                        >Got it</DrButtonBase>

                        <DrButtonBase
                          size="small"
                          variant="outline"
                          @click="() => markBooked(item)"
                        >Mark as booked</DrButtonBase>

                        <DrButtonBase
                          size="small"
                          variant="outline"
                          @click="() => hideRoom(item)"
                        >Hide room</DrButtonBase>
                      </div>
                    </template>
                  </DrDropdown>
                </div>
              </template>
            </DrGridList>
          </template>
        </DrDropdown>

        <DrButtonBase
          size="small"
          variant="outline"
          :disabled="rooms === studios"
          @click="restoreRooms"
        >Restore rooms</DrButtonBase>
      </DrSection>

      <DrSection
        title="Find a studio"
        class="GalleryExample__panel"
      >
        <DrDropdown
          v-model:open="browsing"
          popup="grid"
          combobox="editable"
          width="anchor"
          :anchor="frame"
        >
          <template #trigger="{ native }">
            <DrControl
              message="Type to filter. Use ↓ and ↑ to browse. F2 opens row actions. Escape returns to the field."
              bordered
            >
              <template #label>Studio name</template>

              <template #default="field">
                <div
                  ref="frame"
                  class="DrGridListGallery__frame"
                >
                  <DrInputBase
                    :id="field.id"
                    :ref="native.ref"
                    v-model="query"
                    autocomplete="off"
                    placeholder="Search rooms"
                    :aria="{ ...native.aria, ariaDescribedBy: field.describedBy }"
                    @input="handleInput"
                    @click="native.onClick"
                    @keydown="native.onKeydown"
                    @compositionstart="native.onCompositionstart"
                    @compositionend="native.onCompositionend"
                  />
                </div>
              </template>
            </DrControl>
          </template>

          <template #default="{ connection }">
            <DrGridList
              :model-value="match"
              :items="matches"
              :item-disabled="isBooked"
              :item-key="room => room.id"
              :connection="connection"
              :aria="{ ariaLabel: 'Studio matches' }"
              @update:model-value="handleStudio"
            >
              <template #item="{ item, disabled }">
                <div class="DrGridListGallery__room">
                  <span class="DrGridListGallery__name">
                    {{ item.name }}
                    <span
                      v-if="disabled"
                      class="DrGridListGallery__hint"
                    >Booked</span>
                  </span>

                  <StudioDetails
                    :studio="item"
                    :disabled="disabled"
                  />
                </div>
              </template>
            </DrGridList>
          </template>
        </DrDropdown>

        <span class="GalleryExample__output">Selected · {{ match?.name ?? 'None' }}</span>
      </DrSection>
    </div>
  </div>
</template>

<style scoped>
  .DrGridListGallery__list {
    border: 1px solid var(--dr-color-border-primary);
  }

  .DrGridListGallery__hint {
    color: var(--dr-color-text-secondary);
    font-size: var(--dr-font-size-small);
    font-weight: 400;
    line-height: 1.5;
  }

  .DrGridListGallery__room {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--dr-space-small);
  }

  .DrGridListGallery__name {
    display: grid;
    flex: 1;
    min-width: 5rem;
  }

  .DrGridListGallery__pin {
    min-height: var(--dr-control-size-small);
    padding: var(--dr-space-xsmall) var(--dr-space-small);
    border: 1px solid var(--dr-color-border-primary);
    border-radius: var(--dr-border-radius-control);
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--dr-font-size-small);
    cursor: pointer;
  }

  .DrGridListGallery__pin[aria-pressed="true"] {
    background: var(--dr-color-text-primary);
    color: var(--dr-color-background-primary);
  }

  .DrGridListGallery__pin:disabled {
    cursor: var(--dr-disabled-cursor);
    opacity: var(--dr-opacity-50);
  }

  .DrGridListGallery__pin:enabled:hover {
    border-color: currentcolor;
  }

  .DrGridListGallery__equipment {
    display: grid;
    gap: var(--dr-space-medium);
    padding: var(--dr-space-medium);
  }

  .DrGridListGallery__frame {
    display: flex;
    flex: 1;
    min-width: 0;
  }
</style>
