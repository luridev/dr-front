import { isNonBlankString } from '@/strings/lib/isNonBlankString/isNonBlankString';

// Capture common trigger labels when opening, without copying an editable value or changing the trigger's ID.
export function getDropdownLabel(trigger: HTMLElement) {
  const ids = trigger.getAttribute('aria-labelledby');
  const referenced = ids?.split(/\s+/).map((id) => trigger.ownerDocument.getElementById(id)?.textContent).join(' ');

  const labels = trigger instanceof HTMLInputElement || trigger instanceof HTMLButtonElement
    ? Array.from(trigger.labels ?? [], (label) => label.textContent).join(' ')
    : undefined;

  return [
    referenced,
    trigger.getAttribute('aria-label'),
    labels,
    trigger.matches('button, [role="button"]') ? trigger.innerText : undefined,
    trigger.title,
  ].find(isNonBlankString)?.trim();
}
