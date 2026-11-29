import { createFocusTrap } from 'focus-trap';
import { isFocusable } from 'tabbable';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { computed, nextTick, shallowRef } from 'vue';
import { useDialogFocus } from '@/overlays/lib/dialogFocus/useDialogFocus';
import { createDocumentFixture } from '@/overlays/lib/documentModality/document.support';
import { mountSetup } from '~/tests/vitest/setup.support';
import type { Options } from 'focus-trap';
import type { DialogFocusSetup } from '@/overlays/lib/dialogFocus/types';

vi.mock(import('focus-trap'), () => ({
  createFocusTrap: vi.fn(() => ({
    active: false,
    paused: false,
    activate: vi.fn(),
    deactivate: vi.fn(),
    pause: vi.fn(),
    unpause: vi.fn(),
    updateContainerElements: vi.fn(),
  })),
}));

vi.mock(import('tabbable'), () => ({ isFocusable: vi.fn() }));

async function openTrap(context: DialogFocusSetup) {
  const app = mountSetup(() => {
    useDialogFocus(context);
  });

  onTestFinished(() => {
    app.unmount();
  });

  await nextTick();

  return vi.mocked(createFocusTrap).mock.lastCall?.[1]?.setReturnFocus;
}

function createContext(returnFocus: DialogFocusSetup['returnFocus']): DialogFocusSetup {
  return { root: shallowRef(createDocumentFixture().document.body), active: computed(() => true), returnFocus };
}

function resolveTarget(setReturnFocus: Options['setReturnFocus'], previous = createDocumentFixture().document.body) {
  if (typeof setReturnFocus !== 'function') {
    throw new Error('Expected a return-focus callback.');
  }

  return setReturnFocus(previous);
}

describe('dialog return focus', () => {
  it('keeps the trap’s previous target when there is no coordinator', async () => {
    const previous = createDocumentFixture().document.body;
    const setReturnFocus = await openTrap(createContext(undefined));

    expect(resolveTarget(setReturnFocus, previous)).toBe(previous);
  });

  it('returns only focusable candidates from the trap’s document', async () => {
    const context = createContext(() => false);
    const fixture = createDocumentFixture();
    context.root = shallowRef(fixture.document.body);
    const candidate = fixture.background();
    const setReturnFocus = await openTrap(context);

    expect(resolveTarget(setReturnFocus)).toBe(false);
    context.returnFocus = () => createDocumentFixture().background();
    expect(resolveTarget(setReturnFocus)).toBe(false);
    expect(isFocusable).not.toHaveBeenCalled();

    context.returnFocus = () => candidate;
    vi.mocked(isFocusable).mockReturnValue(false);
    expect(resolveTarget(setReturnFocus)).toBe(false);
    vi.mocked(isFocusable).mockReturnValue(true);
    expect(resolveTarget(setReturnFocus)).toBe(candidate);
    expect(isFocusable).toHaveBeenCalledWith(candidate);
  });
});
