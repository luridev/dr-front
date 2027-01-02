export function getOptionScrollDelta(scroller: HTMLElement | null, active: string | HTMLElement | undefined) {
  const option = typeof active === 'string' ? scroller?.querySelector<HTMLElement>(`#${CSS.escape(active)}`) : active;

  if (scroller == null || option == null || scroller.clientHeight === 0) {
    return undefined;
  }

  const viewport = scroller.getBoundingClientRect();
  const rect = option.getBoundingClientRect();
  const { currentCSSZoom, clientTop } = scroller;
  const zoom = currentCSSZoom > 0 ? currentCSSZoom : 1;
  const start = viewport.top + clientTop * zoom;
  const top = rect.top - start;
  // Round outwards in viewport pixels. A zoomed scrollTop can also lose a local pixel on read.
  const rounding = zoom === 1 ? 0 : zoom;

  if (top < 0) {
    return (Math.floor(top) - rounding) / zoom;
  }

  // The integer clientHeight can extend past the actual fractional edge.
  const end = Math.min(viewport.bottom, start + scroller.clientHeight * zoom);

  return rect.bottom > end ? Math.min(top, Math.ceil(rect.bottom - end) + rounding) / zoom : 0;
}

export function ensureOptionVisible(scroller: HTMLElement | null, active: string | HTMLElement | undefined) {
  const delta = getOptionScrollDelta(scroller, active);

  if (scroller != null && delta != null && delta !== 0) {
    // Some engines truncate fractional scroll offsets, leaving the edge of a cell clipped.
    scroller.scrollTop += delta < 0 ? Math.floor(delta) : Math.ceil(delta);
  }
}
