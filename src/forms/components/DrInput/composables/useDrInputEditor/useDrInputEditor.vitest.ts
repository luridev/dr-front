import { describe, expect, it, vi } from 'vitest';
import { computed, createSSRApp, defineComponent, h, nextTick, ref, shallowRef, unref } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { provideDrInputEditor, useDrInputEditor } from '@/forms/components/DrInput/composables/useDrInputEditor/useDrInputEditor';
import type { Component } from 'vue';
import type { DrInputEditor, DrInputEditorFactory } from '@/forms/components/DrInput/composables/useDrInputEditor/types';

function createEditorProbe() {
  const results = new Map<string, DrInputEditor>();
  const input = shallowRef<HTMLInputElement | null>(null);
  const model = ref('initial');
  const readonly = ref(false);
  const params = { input, model, readonly: () => readonly.value };

  const Input = defineComponent({
    props: { name: { type: String, required: true } },
    setup(props, { slots }) {
      results.set(props.name, useDrInputEditor(params));

      return () => h('div', slots.default?.());
    },
  });

  function provider(factory: DrInputEditorFactory): Component {
    return defineComponent({
      setup(_props, { slots }) {
        provideDrInputEditor(factory);

        return () => slots.default?.();
      },
    });
  }

  function editor(name = 'input') {
    const result = results.get(name);

    if (result == null) {
      throw new Error(`Input probe was not rendered: ${name}`);
    }

    return result;
  }

  return { Input, provider, editor, params, readonly };
}

describe('useDrInputEditor', () => {
  it('renders the current model and leaves detached inputs alone during reconciliation', async () => {
    const { Input, params, editor } = createEditorProbe();

    await renderToString(createSSRApp(() => h(Input, { name: 'input' })));

    const { getInputValue, handleInput } = editor();

    expect(getInputValue?.()).toBe('initial');

    const first = { value: 'editing' } as HTMLInputElement;

    params.input.value = first;
    handleInput?.();
    params.model.value = 'external';
    expect(getInputValue?.()).toBe('external');

    const replacement = { value: 'replacement' } as HTMLInputElement;

    params.input.value = replacement;
    await nextTick();
    expect(replacement.value).toBe('external');
    expect(first.value).toBe('editing');

    replacement.value = 'next edit';
    handleInput?.();
    params.input.value = null;
    params.model.value = '';
    await nextTick();
    expect(getInputValue?.()).toBe('');
    expect(replacement.value).toBe('next edit');
  });

  it('edits plain text without a provider and ignores events without an input or while readonly', async () => {
    const { Input, editor, params, readonly } = createEditorProbe();

    await renderToString(createSSRApp(() => h(Input, { name: 'input' })));

    expect(editor().inputMode).toBeUndefined();
    expect(editor().handleInput).toBeTypeOf('function');
    editor().handleInput?.();
    expect(params.model.value).toBe('initial');

    params.input.value = { value: 'plain / 日本語' } as HTMLInputElement;
    editor().handleInput?.();
    expect(params.model.value).toBe('plain / 日本語');

    readonly.value = true;
    params.input.value.value = 'blocked';
    editor().handleInput?.();
    expect(params.model.value).toBe('plain / 日本語');
  });

  it('defers external replacements during composition only while the field is editable', async () => {
    const { Input, editor, params, readonly } = createEditorProbe();

    await renderToString(createSSRApp(() => h(Input, { name: 'input' })));

    const { getInputValue, handleInput, handleCompositionEnd } = editor();
    const field = { value: 'に' } as HTMLInputElement;

    params.input.value = field;
    handleInput?.({ isComposing: true } as InputEvent);
    params.model.value = 'external';
    await nextTick();
    expect(field.value).toBe('に');
    expect(getInputValue?.()).toBe('に');

    readonly.value = true;
    expect(getInputValue?.()).toBe('external');

    readonly.value = false;
    handleCompositionEnd?.();
    await nextTick();
    expect(field.value).toBe('に');
    expect(getInputValue?.()).toBe('に');

    await vi.waitFor(() => {
      expect(field.value).toBe('external');
    });
  });

  it('uses the normal update cycle once the final input arrives', async () => {
    const { Input, editor, params } = createEditorProbe();

    await renderToString(createSSRApp(() => h(Input, { name: 'input' })));

    const { handleCompositionEnd, handleInput, getInputValue } = editor();
    const field = { value: '東京' } as HTMLInputElement;
    params.input.value = field;
    handleCompositionEnd?.();
    await nextTick();
    expect(getInputValue?.()).toBe('東京');

    handleInput?.();
    expect(params.model.value).toBe('東京');
    params.model.value = 'accepted';
    await nextTick();
    expect(field.value).toBe('accepted');
  });

  it('passes the live field bindings to the editor and preserves reactive input mode', async () => {
    const { Input, provider, editor, params, readonly } = createEditorProbe();
    const mode = ref<'text' | 'numeric'>('text');
    const result = { inputMode: computed(() => mode.value), handleInput: vi.fn() };
    const factory = vi.fn(() => result);
    const Provider = provider(factory);

    await renderToString(createSSRApp(() => h(Provider, null, () => h(Input, { name: 'input' }))));

    expect(factory).toHaveBeenCalledExactlyOnceWith(params);
    expect(editor()).toBe(result);
    expect(unref(editor().inputMode)).toBe('text');
    mode.value = 'numeric';
    expect(unref(editor().inputMode)).toBe('numeric');
    readonly.value = true;
    expect(params.readonly()).toBe(true);
  });

  it('accepts a constant input mode without adding a fallback input handler', async () => {
    const { Input, provider, editor } = createEditorProbe();
    const Provider = provider(() => ({ inputMode: 'text' }));

    await renderToString(createSSRApp(() => h(Provider, null, () => h(Input, { name: 'input' }))));

    expect(unref(editor().inputMode)).toBe('text');
    expect(editor().handleInput).toBeUndefined();
  });

  it('isolates slot descendants while preserving the provider for sibling fields', async () => {
    const { Input, provider, editor } = createEditorProbe();
    const result = { handleInput: vi.fn() };
    const factory = vi.fn(() => result);
    const Provider = provider(factory);

    await renderToString(createSSRApp(() => h(Provider, null, () => [
      h(Input, { name: 'parent' }, () => h(Input, { name: 'slot' })),
      h(Input, { name: 'sibling' }),
    ])));

    expect(editor('parent')).toBe(result);
    expect(editor('sibling')).toBe(result);
    expect(editor('slot')).not.toBe(result);
    expect(factory).toHaveBeenCalledTimes(2);
  });

  it('uses the nearest nested provider and isolates its descendants again', async () => {
    const { Input, provider, editor } = createEditorProbe();
    const outer = { handleInput: vi.fn() };
    const inner = { handleInput: vi.fn() };
    const Outer = provider(() => outer);
    const Inner = provider(() => inner);

    await renderToString(createSSRApp(() => h(Outer, null, () =>
      h(Input, { name: 'outer' }, () =>
        h(Inner, null, () => h(Input, { name: 'inner' }, () => h(Input, { name: 'slot' }))),
      ),
    )));

    expect(editor('outer')).toBe(outer);
    expect(editor('inner')).toBe(inner);
    expect(editor('slot')).not.toBe(inner);
    expect(editor('slot')).not.toBe(outer);
  });
});
