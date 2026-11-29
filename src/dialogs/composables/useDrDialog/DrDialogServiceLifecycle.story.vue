<script setup lang="ts">
import { useTemplateRef } from 'vue';
import DrDialogServiceGallery from '@/dialogs/composables/useDrDialog/DrDialogServiceGallery.story.vue';
import { DrConfigProvider, DrModalHost } from '@/index';
import type { DialogServiceLifecycleProps } from '@/dialogs/composables/useDrDialog/types.support';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DialogServiceLifecycleProps>(), { active: true, ready: true });
const background = useTemplateRef<HTMLElement>('background');
</script>

<template>
  <DrModalHost :background-root="props.ready ? background : null">
    <div ref="background">
      <DrConfigProvider :language="props.language">
        <KeepAlive>
          <DrDialogServiceGallery v-if="props.active" />
        </KeepAlive>
      </DrConfigProvider>
    </div>
  </DrModalHost>
</template>
