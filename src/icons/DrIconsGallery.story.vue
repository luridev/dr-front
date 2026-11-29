<script setup lang="ts">
import { computed, ref } from 'vue';
import * as icons from '@/icons';
import { DrCheckbox, DrIconButton } from '@/index';

defineOptions({ inheritAttrs: false });

const large = ref(false);
const accent = ref(false);
const sizes = computed(() => large.value ? [16, 20, 24, 40] : [16, 20, 24]);
</script>

<template>
  <div class="GalleryExample">
    <div class="GalleryExample__row">
      <DrCheckbox
        v-model="large"
        label="Include 40 px"
      />

      <DrCheckbox
        v-model="accent"
        label="Accent color"
      />

      <span class="GalleryExample__output">Bottom row uses DrIconButton.</span>
    </div>

    <div
      class="DrIconsGallery__grid"
      :class="{ DrIconsGallery__grid_accent: accent }"
    >
      <figure
        v-for="(icon, name) in icons"
        :key="name"
        class="DrIconsGallery__item"
      >
        <figcaption>{{ name }}</figcaption>

        <div class="DrIconsGallery__sizes">
          <div
            v-for="size in sizes"
            :key="size"
            class="DrIconsGallery__sample"
          >
            <span>{{ size }} px</span>

            <component
              :is="icon"
              :size="size"
            />

            <DrIconButton
              class="DrIconsGallery__button"
              :title="`${name}, ${size} px`"
            >
              <component
                :is="icon"
                :size="size"
              />
            </DrIconButton>
          </div>
        </div>
      </figure>
    </div>
  </div>
</template>

<style scoped>
  .DrIconsGallery__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 212px), 1fr));
    gap: var(--dr-space-medium);
  }

  .DrIconsGallery__grid_accent {
    color: var(--dr-color-text-warning);
  }

  .DrIconsGallery__item {
    display: grid;
    justify-items: center;
    gap: var(--dr-space-small);
    min-width: 0;
    margin: 0;
    padding: var(--dr-space-medium);
    border: 1px solid var(--dr-color-border-primary);
    border-radius: var(--dr-border-radius-control);
    font-size: var(--dr-font-size-small);
    text-align: center;
    overflow-wrap: anywhere;
  }

  .DrIconsGallery__sizes {
    display: grid;
    grid-auto-columns: max-content;
    grid-auto-flow: column;
    gap: var(--dr-space-small);
  }

  .DrIconsGallery__sample {
    display: grid;
    grid-template-rows: auto 1fr auto;
    place-items: center;
    gap: var(--dr-space-small);
  }

  .DrIconsGallery__sample > span {
    color: var(--dr-color-text-secondary);
  }

  .DrIconsGallery__button {
    min-width: 32px;
    min-height: 32px;
    padding: var(--dr-space-xsmall);
    border: 1px solid var(--dr-color-border-primary);
  }
</style>
