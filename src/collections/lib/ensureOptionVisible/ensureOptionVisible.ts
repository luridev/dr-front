export function getOptionScrollDelta(scroller: HTMLElement | null, activeId: string | undefined) {
  const option = activeId == null ? undefined : scroller?.querySelector<HTMLElement>(`#${CSS.escape(activeId)}`);

  if (scroller == null || option == null || scroller.clientHeight === 0) {
    return undefined;
  }

  const viewport = scroller.getBoundingClientRect();
  const rect = option.getBoundingClientRect();
  const top = rect.top - viewport.top - scroller.clientTop;
  const bottom = rect.bottom - viewport.top - scroller.clientTop;

  if (top < 0) {
    return top;
  }

  return bottom > scroller.clientHeight ? Math.min(top, bottom - scroller.clientHeight) : 0;
}

export function ensureOptionVisible(scroller: HTMLElement | null, activeId: string | undefined) {
  const delta = getOptionScrollDelta(scroller, activeId);

  if (scroller != null && delta != null && delta !== 0) {
    scroller.scrollTop += delta;
  }
}
