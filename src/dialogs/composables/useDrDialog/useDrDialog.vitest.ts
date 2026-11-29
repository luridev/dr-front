import { describe, expect, it } from 'vitest';
import { provide } from 'vue';
import { useDrDialog } from '@/dialogs/composables/useDrDialog/useDrDialog';
import { drOverlayKey } from '@/overlays/keys';
import { createDocumentFixture } from '@/overlays/lib/documentModality/document.support';
import { createOverlayContext } from '@/overlays/lib/overlayContext/overlayContext';
import { mountSetup, requireValue } from '~/tests/vitest/setup.support';
import type { DrDialogPromptProps } from '@/dialogs/components/DrDialogPrompt/types';
import type { DrDialogService } from '@/dialogs/types';

function createHost(fixture = createDocumentFixture()) {
  const host = createOverlayContext();
  host.setPortalTarget(fixture.background());
  host.setBackgroundRoot(fixture.background());

  return host;
}

function mountService(host?: ReturnType<typeof createOverlayContext>) {
  let service!: DrDialogService;

  const app = mountSetup(() => {
    service = useDrDialog();
  }, () => {
    if (host != null) {
      provide(drOverlayKey, host);
    }
  });

  return { service, app };
}

function prompt(host: ReturnType<typeof createOverlayContext>, index = 0) {
  const layer = requireValue(host.layers.value[index]);

  return requireValue(layer.content?.props) as DrDialogPromptProps;
}

describe('useDrDialog results', () => {
  it('rejects failed opening and can try again after the host becomes ready', async () => {
    expect(() => useDrDialog()).toThrow('during setup');
    const missing = mountService();
    await expect(missing.service.confirm({ title: 'Confirm' })).rejects.toThrow('ancestor <DrModalHost>');
    missing.app.unmount();

    const host = createOverlayContext();
    const { service, app } = mountService(host);
    await expect(service.message({ title: 'Message' })).rejects.toThrow('mounted <DrModalHost>');
    const fixture = createDocumentFixture();
    host.setPortalTarget(fixture.background());
    host.setBackgroundRoot(fixture.background());
    const message = service.message({ title: 'Ready' });
    prompt(host).answer(true);
    await expect(message).resolves.toBeUndefined();
    expect(host.layers.value).toHaveLength(0);
    host.dispose();
    await expect(service.confirm({ title: 'Disposed' })).rejects.toThrow('active owner and host');
    app.unmount();
  });

  it('keeps simultaneous answers separate and ignores stale or covered actions', async () => {
    const host = createHost();
    const { service, app } = mountService(host);
    const first = service.confirm({ title: 'First' });
    const second = service.confirm({ title: 'Second' });
    const lower = prompt(host);
    const upper = prompt(host, 1);

    lower.answer(true);
    expect(host.layers.value).toHaveLength(2);
    upper.answer(true);
    upper.answer(false);
    expect(host.layers.value).toHaveLength(1);
    lower.answer(false);
    await expect(Promise.all([first, second])).resolves.toStrictEqual([false, true]);
    expect(host.layers.value).toHaveLength(0);
    app.unmount();
  });

  it('settles open calls on host loss and owner disposal without disturbing a sibling host', async () => {
    const fixture = createDocumentFixture();
    const firstHost = createHost(fixture);
    const otherHost = createHost(fixture);
    const firstOwner = mountService(firstHost);
    const other = mountService(otherHost);
    const first = firstOwner.service.confirm({ title: 'First' });
    const notice = firstOwner.service.message({ title: 'Notice' });
    const retained = other.service.confirm({ title: 'Independent' });
    firstHost.setBackgroundRoot(null);
    await expect(Promise.all([first, notice])).resolves.toStrictEqual([false, undefined]);
    expect(otherHost.layers.value).toHaveLength(1);
    prompt(otherHost).answer(true);
    await expect(retained).resolves.toBe(true);

    const pending = other.service.confirm({ title: 'Pending' });
    other.app.unmount();
    await expect(pending).resolves.toBe(false);
    await expect(other.service.message({ title: 'Unmounted' })).rejects.toThrow('active owner and host');
    expect(otherHost.layers.value).toHaveLength(0);
    firstOwner.app.unmount();
  });

  it('maps dismissal of a message to void and dismissal of a confirmation to false', async () => {
    const fixture = createDocumentFixture();
    const host = createHost(fixture);
    const { service, app } = mountService(host);
    const options = { title: 'Dismiss', mode: 'dismissible' } as const;
    const message = service.message(options);
    fixture.keydown();
    await expect(message).resolves.toBeUndefined();
    const confirmation = service.confirm(options);
    fixture.keydown();
    await expect(confirmation).resolves.toBe(false);
    app.unmount();
  });
});
