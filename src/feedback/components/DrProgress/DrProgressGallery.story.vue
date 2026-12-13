<script setup lang="ts">
import { ref } from 'vue';
import { DrButton, DrProgress, DrSection } from '@/index';
import type { DrProgressSize, DrProgressState } from '@/index';

defineOptions({ inheritAttrs: false });

const sizes: Array<DrProgressSize> = ['small', 'medium', 'large'];
const states: Array<DrProgressState> = ['normal', 'warning', 'danger'];
const percentages = [0, 40, 100];
const fileCount = 8;
const copied = ref<number>();
const cancelled = ref(false);

function copyFile() {
  copied.value = (copied.value ?? 0) + 1;
}

function cancel() {
  cancelled.value = true;
}

function restart() {
  copied.value = undefined;
  cancelled.value = false;
}
</script>

<template>
  <div class="GalleryExample DrProgressGallery">
    <DrSection title="Determinate">
      <span>Top to bottom · small, medium, large</span>

      <div class="DrProgressGallery__grid">
        <span>State</span>

        <bdi
          v-for="value in percentages"
          :key="value"
        >{{ value }}%</bdi>

        <template
          v-for="state in states"
          :key="state"
        >
          <span>{{ state }}</span>

          <div
            v-for="value in percentages"
            :key="value"
            class="DrProgressGallery__stack"
          >
            <DrProgress
              v-for="size in sizes"
              :key="size"
              :size="size"
              :state="state"
              :value="value"
              :aria="{ ariaLabel: `Progress, ${state}, ${size}, ${value}%` }"
            />
          </div>
        </template>
      </div>
    </DrSection>

    <DrSection title="Indeterminate">
      <div class="DrProgressGallery__grid DrProgressGallery__grid_indeterminate">
        <span>State</span>

        <bdi>small (64&nbsp;px)</bdi>

        <span>medium</span>

        <span>large</span>

        <template
          v-for="state in states"
          :key="state"
        >
          <span>{{ state }}</span>

          <DrProgress
            v-for="size in sizes"
            :key="size"
            :size="size"
            :state="state"
            :aria="{ ariaLabel: `Synchronizing, ${state}, ${size}` }"
          />
        </template>
      </div>
    </DrSection>

    <DrSection title="Copying files">
      <div
        v-if="!cancelled"
        class="DrProgressGallery__example"
      >
        <span>{{ copied === undefined ? 'Waiting for the file list' : `Copied ${copied} of ${fileCount} files` }}</span>

        <DrProgress
          class="DrProgressGallery__compact"
          size="small"
          :value="copied"
          :max="fileCount"
          :aria="{ ariaLabel: 'Copying files' }"
        />
      </div>

      <span v-else>Copy cancelled</span>

      <div class="GalleryExample__row">
        <DrButton
          :disabled="cancelled || copied === fileCount"
          @click="copyFile"
        >Copy one file</DrButton>

        <DrButton
          :disabled="cancelled || copied === fileCount"
          @click="cancel"
        >Cancel</DrButton>

        <DrButton @click="restart">Restart</DrButton>
      </div>
    </DrSection>
  </div>
</template>

<style scoped>
  .DrProgressGallery {
    max-inline-size: 42rem;
  }

  .DrProgressGallery__grid {
    display: grid;
    grid-template-columns: 4rem repeat(3, minmax(0, 1fr));
    align-items: center;
    gap: var(--dr-space-large) clamp(var(--dr-space-xsmall), 2vw, var(--dr-space-medium));
  }

  .DrProgressGallery__grid_indeterminate {
    grid-template-columns: 4rem 64px minmax(4rem, 1fr) minmax(0, 1fr);
  }

  .DrProgressGallery__stack,
  .DrProgressGallery__example {
    display: grid;
    gap: var(--dr-space-small);
  }

  .DrProgressGallery__compact {
    max-inline-size: 64px;
  }
</style>
