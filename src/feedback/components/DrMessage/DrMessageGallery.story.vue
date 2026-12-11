<script setup lang="ts">
import { ref } from 'vue';
import { DrButton, DrMessage, DrSection } from '@/index';

defineOptions({ inheritAttrs: false });

const savedCount = ref(1);
const failure = ref(false);
const details = 'The original is still available at the following location.\n/projects/archive/a-very-long-document-name-without-spaces/0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef.txt';

function saveCopy() {
  savedCount.value += 1;
}

function toggleFailure() {
  failure.value = !failure.value;
}
</script>

<template>
  <div class="GalleryExample">
    <DrSection title="Static messages">
      <p>
        Only the message prop is required. Static messages default to the info variant and align to the start.
        Use title and note for additional context.
      </p>

      <DrMessage message="Choose a document to preview its contents." />

      <DrMessage
        variant="warning"
        title="Unsaved changes"
        :message="details"
        note="Save a copy before closing this window."
      />
    </DrSection>

    <DrSection title="Dynamic status">
      <template #actions>
        <DrButton @click="saveCopy">Save a copy</DrButton>
      </template>

      <p>
        Set aria.role to status for polite updates. Mount the status region before changing its text.
        Use alert for urgent announcements.
      </p>

      <DrMessage
        variant="success"
        :aria="{ role: 'status' }"
        :message="`Copies saved: ${savedCount}`"
      />
    </DrSection>

    <DrSection title="Urgent notification">
      <template #actions>
        <DrButton @click="toggleFailure">{{ failure ? 'Dismiss' : 'Simulate failure' }}</DrButton>
      </template>

      <DrMessage
        v-if="failure"
        variant="error"
        :aria="{ role: 'alert' }"
        title="Unable to save"
        message="Your changes are still in memory. Check the connection and try again."
      />
    </DrSection>

    <DrSection title="Centered by the container">
      <div class="MessagePreview">
        <DrMessage
          align="center"
          title="No matches"
          message="Try a different search term."
        />
      </div>
    </DrSection>
  </div>
</template>

<style scoped>
  .MessagePreview {
    display: grid;
    place-items: center;
    min-height: 12rem;
    background: var(--dr-color-background-primary);
  }
</style>
