export function isComposingKey(event: KeyboardEvent) {
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- IME may report 229 after compositionend.
  return event.isComposing || event.keyCode === 229;
}
