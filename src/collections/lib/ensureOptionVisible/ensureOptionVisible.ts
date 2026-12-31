export function getOptionScrollDelta(scroller: HTMLElement | null, active: string | HTMLElement | undefined) {
  const option = typeof active === 'string' ? scroller?.querySelector<HTMLElement>(`#${CSS.escape(active)}`) : active;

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

export function ensureOptionVisible(scroller: HTMLElement | null, active: string | HTMLElement | undefined) {
  const delta = getOptionScrollDelta(scroller, active);

  if (scroller != null && delta != null && delta !== 0) {
    // Some engines truncate fractional scroll offsets, leaving the edge of a cell clipped.
    scroller.scrollTop += delta < 0 ? Math.floor(delta) : Math.ceil(delta);
  }
}
