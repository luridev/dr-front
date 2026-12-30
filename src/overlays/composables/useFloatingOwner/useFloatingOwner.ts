import { computed, inject } from 'vue';
import { getDocumentModality } from '@/overlays/lib/documentModality/documentModality';
import { floatingScopeKey } from '@/overlays/lib/floatingScope/floatingScope';
import type { Ref } from 'vue';

export function useFloatingOwner(root: Readonly<Ref<HTMLElement | null>>) {
  const owner = inject(floatingScopeKey, undefined);
  const portalTarget = computed(() => owner?.target.value ?? root.value?.ownerDocument.body);

  const ownerActive = computed(() => owner?.active.value ??
    (root.value == null || !getDocumentModality(root.value.ownerDocument).hasModal.value));

  return { ownerActive, portalTarget };
}
