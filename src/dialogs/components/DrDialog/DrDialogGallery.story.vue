<script setup lang="ts">
import { computed, onScopeDispose, ref, useId, useTemplateRef, watch } from 'vue';
import { DrButton, DrDialog, DrInput, DrSelect } from '@/index';

defineOptions({ inheritAttrs: false });

const info = ref(false);
const deleting = ref(false);
const editing = ref(false);
const discarding = ref(false);
const reading = ref(false);
const hasDraft = ref(true);
const projectsHeading = useTemplateRef<HTMLElement>('projectsHeading');
const cancelId = useId();
const formId = useId();
const project = ref('Field notes');
const draft = ref('');
const formats = ['Plain text', 'Markdown'];
const format = ref('Markdown');
const draftFormat = ref('Markdown');
const dirty = computed(() => draft.value !== project.value || draftFormat.value !== format.value);
const saving = ref(false);
const formMode = computed(() => saving.value || dirty.value ? 'explicit' : 'dismissible');
let timer: ReturnType<typeof setTimeout> | undefined;

function openInfo() {
  info.value = true;
}

function closeInfo() {
  info.value = false;
}

function openDelete() {
  deleting.value = true;
}

function cancelDelete() {
  deleting.value = false;
}

function openLog() {
  reading.value = true;
}

function closeLog() {
  reading.value = false;
}

function keepEditing() {
  discarding.value = false;
}

function initialCancel(root: HTMLElement) {
  return root.querySelector<HTMLButtonElement>(`#${CSS.escape(cancelId)}`);
}

function returnToProjects(opener: HTMLElement | null) {
  return opener?.isConnected === true ? opener : projectsHeading.value;
}

function removeDraft() {
  hasDraft.value = false;
  deleting.value = false;
}

function edit() {
  draft.value = project.value;
  draftFormat.value = format.value;
  editing.value = true;
}

function requestFinish() {
  if (dirty.value) {
    discarding.value = true;
  } else {
    editing.value = false;
  }
}

function discard() {
  discarding.value = false;
  editing.value = false;
}

function stopSave() {
  clearTimeout(timer);
  saving.value = false;
}

function save() {
  if (saving.value || draft.value.trim() === '') {
    return;
  }

  saving.value = true;

  timer = setTimeout(() => {
    project.value = draft.value.trim();
    format.value = draftFormat.value;
    editing.value = false;
  }, 1200);
}

watch(editing, (open) => {
  if (!open) {
    stopSave();
  }
});

onScopeDispose(stopSave);
</script>

<template>
  <section class="DialogGallery">
    <h3
      ref="projectsHeading"
      tabindex="-1"
    >Projects</h3>

    <p>{{ project }} · {{ format }}</p>

    <div class="DialogGallery__actions">
      <DrButton @click="openInfo">Import summary</DrButton>

      <DrButton
        v-if="hasDraft"
        @click="openDelete"
      >Delete draft</DrButton>

      <DrButton @click="edit">Edit project</DrButton>

      <DrButton @click="openLog">Activity log</DrButton>
    </div>

    <details>
      <summary>How these dialogs work</summary>

      <dl>
        <dt>Import summary</dt>

        <dd>
          In dismissible mode, Escape, a backdrop press and the close button each request a model update.
          Declining the request keeps the dialog open with its fields intact.
        </dd>

        <dt>Delete draft</dt>

        <dd>
          The title names the alert dialog and the description explains the consequence.
          Explicit mode leaves the decision to the footer. Focus starts on Cancel.
          After deletion, focus returns to Projects because the opener is gone.
        </dd>

        <dt>Edit project</dt>

        <dd>
          Unsaved changes or a pending save switch the open form to explicit mode.
          Cancel opens a nested dialog to confirm discarding changes. Saving closes the form through its model.
        </dd>

        <dt>Activity log</dt>

        <dd>
          The body scrolls while the footer stays visible. A class on the panel sets its width with --dr-dialog-width.
          Values that must survive closing belong in the owner.
        </dd>
      </dl>

      <p>
        initialFocus(root) can read a native template ref or find a control inside the panel by ID.
        By default, a focusable control with autofocus or data-dr-dialog-initial-focus takes priority over the title.
        returnFocus(opener) can choose a replacement or return null to skip restoration.
      </p>
    </details>

    <DrDialog
      v-model="info"
      title="Import complete"
      description="Twelve notes were imported."
    >
      <template #footer>
        <DrButton @click="closeInfo">Done</DrButton>
      </template>
    </DrDialog>

    <DrDialog
      v-model="deleting"
      title="Delete draft?"
      description="The draft will be permanently removed from this project."
      :aria="{ role: 'alertdialog' }"
      mode="explicit"
      :initial-focus="initialCancel"
      :return-focus="returnToProjects"
    >
      <template #footer>
        <DrButton
          :id="cancelId"
          @click="cancelDelete"
        >Cancel</DrButton>

        <DrButton
          state="danger"
          @click="removeDraft"
        >Delete</DrButton>
      </template>
    </DrDialog>

    <DrDialog
      v-model="editing"
      title="Edit project"
      :mode="formMode"
    >
      <form
        :id="formId"
        class="DialogGallery__form"
        @submit.prevent="save"
      >
        <DrInput
          v-model="draft"
          label="Project name"
          :disabled="saving"
        />

        <DrSelect
          v-model="draftFormat"
          label="File format"
          :items="formats"
          :disabled="saving"
        />

        <p
          v-if="saving"
          role="status"
        >Saving…</p>
      </form>

      <template #footer>
        <DrButton
          :disabled="saving"
          @click="requestFinish"
        >Cancel</DrButton>

        <DrButton
          :form="formId"
          type="submit"
          :loading="saving"
        >Save</DrButton>
      </template>

      <DrDialog
        v-model="discarding"
        title="Discard changes?"
        description="Your edits have not been saved."
      >
        <template #footer>
          <DrButton @click="keepEditing">Keep editing</DrButton>

          <DrButton @click="discard">Discard</DrButton>
        </template>
      </DrDialog>
    </DrDialog>

    <DrDialog
      v-model="reading"
      class="DialogGallery__wide"
      title="Activity log"
    >
      <ol>
        <li
          v-for="entry in 80"
          :key="entry"
        >Imported note {{ entry }}</li>
      </ol>

      <template #footer>
        <DrButton @click="closeLog">Done</DrButton>
      </template>
    </DrDialog>
  </section>
</template>

<style scoped>
  .DialogGallery__actions,
  .DialogGallery__form {
    display: flex;
    flex-wrap: wrap;
    gap: var(--dr-space-small);
  }

  .DialogGallery__form {
    flex-direction: column;
    padding: var(--dr-space-medium);
  }

  :global(.DialogGallery__wide) {
    --dr-dialog-width: 48rem;
  }
</style>
