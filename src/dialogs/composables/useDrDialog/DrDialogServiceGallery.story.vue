<script setup lang="ts">
import { ref } from 'vue';
import { DrButton, DrDialog, useDrDialog } from '@/index';

defineOptions({ inheritAttrs: false });

const dialog = useDrDialog();
const settings = ref(false);
const result = ref('');

async function showSummary() {
  await dialog.message({ title: 'Import complete', description: 'Twelve notes were imported.' });
  result.value = 'Summary acknowledged';
}

async function archive() {
  const confirmed = await dialog.confirm({ title: 'Archive project?' });
  result.value = confirmed ? 'Project archived' : 'Archive canceled';
}

async function removeDraft() {
  const confirmed = await dialog.confirm({
    title: 'Delete draft?',
    description: 'The draft will be permanently removed.',
    aria: { role: 'alertdialog' },
    mode: 'dismissible',
    confirmButton: { label: 'Delete', state: 'danger', size: 'small' },
    cancelButton: { label: 'Keep draft', variant: 'ghost' },
  });

  result.value = confirmed ? 'Draft deleted' : 'Draft kept';
}

async function publish() {
  if (await dialog.confirm({ title: 'Publish project?' })) {
    await dialog.message({ title: 'Project published', button: { label: 'Done' } });
    result.value = 'Publication acknowledged';
  } else {
    result.value = 'Publication canceled';
  }
}

function openSettings() {
  settings.value = true;
}

function closeSettings() {
  settings.value = false;
}

async function resetSettings() {
  const confirmed = await dialog.confirm({ title: 'Reset preferences?', mode: 'dismissible' });
  result.value = confirmed ? 'Preferences reset' : 'Preferences kept';
}
</script>

<template>
  <section class="GalleryExample">
    <p>Messages and confirmations use the nearest modal host. By default, a footer action completes the prompt.</p>

    <div class="GalleryExample__row">
      <DrButton @click="showSummary">Import summary</DrButton>

      <DrButton @click="archive">Archive project</DrButton>

      <DrButton @click="removeDraft">Delete draft</DrButton>
    </div>

    <p>
      Delete draft uses a danger action and also accepts Escape or a backdrop press as cancellation.
      Publish opens a message after confirmation. Preferences opens a confirmation inside a declarative dialog.
    </p>

    <div class="GalleryExample__row">
      <DrButton @click="publish">Publish project</DrButton>

      <DrButton @click="openSettings">Preferences</DrButton>
    </div>

    <output aria-label="Result">{{ result }}</output>

    <DrDialog
      v-model="settings"
      title="Preferences"
    >
      <DrButton @click="resetSettings">Reset preferences</DrButton>

      <template #footer>
        <DrButton @click="closeSettings">Done</DrButton>
      </template>
    </DrDialog>
  </section>
</template>
