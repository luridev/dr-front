<script setup lang="ts">
import { reactive } from 'vue';
import { DrCheckbox, DrResizeHandle, DrSection } from '@/index';
import type { ResizeExample } from '@/layout/components/DrResizeHandle/types.support';

defineOptions({ inheritAttrs: false });

const vertical = { orientation: 'vertical', value: 120, min: 72, max: 180 } as const;
const horizontal = { orientation: 'horizontal', value: 80, min: 40, max: 120 } as const;

const panels = reactive<Array<ResizeExample>>([
  { ...vertical, id: 'navigation', label: 'Navigation', side: 'start', disabled: false },
  { ...vertical, id: 'details', label: 'Details', side: 'end', disabled: false },
  { ...horizontal, id: 'preview', label: 'Preview', side: 'start', disabled: false },
  { ...horizontal, id: 'console', label: 'Console', side: 'end', disabled: true },
]);

function commit(panel: ResizeExample, value: number) {
  panel.value = value;
  panel.changes = (panel.changes ?? 0) + 1;
}
</script>

<template>
  <div class="GalleryExample DrResizeHandleGallery">
    <div dir="auto">
      Drag a divider or focus it and use the arrow keys to move by 10 px.
      Home and End select the minimum and maximum. Release to commit the preview.
    </div>

    <div class="GalleryExample__grid">
      <DrSection
        v-for="panel in panels"
        :key="panel.id"
        :title="panel.label"
      >
        <template #actions>
          <DrCheckbox
            v-model="panel.disabled"
            label="Disabled"
          />
        </template>

        <div
          class="DrResizeHandleGallery__pair"
          :class="{
            DrResizeHandleGallery__pair_horizontal: panel.orientation === 'horizontal',
            DrResizeHandleGallery__pair_end: panel.side === 'end',
          }"
        >
          <div
            :id="panel.id"
            class="DrResizeHandleGallery__panel"
            dir="ltr"
            :style="{ flexBasis: `${panel.preview ?? panel.value}px` }"
          >
            {{ panel.preview ?? panel.value }} px
          </div>

          <DrResizeHandle
            :value="panel.value"
            :min="panel.min"
            :max="panel.max"
            :orientation="panel.orientation"
            :side="panel.side"
            :disabled="panel.disabled"
            :aria="{ ariaLabel: panel.label, ariaControls: panel.id }"
            @preview="(value) => panel.preview = value"
            @change="(value) => commit(panel, value)"
          />

          <div class="DrResizeHandleGallery__rest">Content</div>
        </div>

        <div
          class="GalleryExample__output"
          dir="auto"
        >
          <div>{{ panel.orientation }} · {{ panel.side }} · {{ panel.min }}–{{ panel.max }} px</div>

          <div>
            Preview {{ panel.preview ?? '—' }} ·
            <output :aria-label="panel.label">Saved {{ panel.value }} px · Changes {{ panel.changes ?? 0 }}</output>
          </div>
        </div>
      </DrSection>
    </div>
  </div>
</template>

<style scoped>
  .DrResizeHandleGallery {
    max-inline-size: 54rem;
  }

  .DrResizeHandleGallery__pair {
    display: flex;
    block-size: 10rem;
    overflow: hidden;
    border: 1px solid var(--dr-color-border-primary);
    border-radius: var(--dr-border-radius-surface);
    background-color: var(--dr-color-background-secondary);
  }

  .DrResizeHandleGallery__pair_horizontal {
    flex-direction: column;
    block-size: 12rem;
  }

  .DrResizeHandleGallery__panel,
  .DrResizeHandleGallery__rest {
    display: grid;
    place-items: center;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  .DrResizeHandleGallery__panel {
    flex-shrink: 0;
    background-color: var(--dr-color-background-primary);
    font-variant-numeric: tabular-nums;
  }

  .DrResizeHandleGallery__rest {
    flex: 1;
    color: var(--dr-color-text-secondary);
  }

  .DrResizeHandleGallery__pair_end .DrResizeHandleGallery__rest {
    order: -1;
  }

  .DrResizeHandleGallery__pair_end .DrResizeHandleGallery__panel {
    order: 1;
  }
</style>
