import { isFocusable } from 'tabbable';
import type { InjectionKey } from 'vue';

export const dialogReturnFocusKey: InjectionKey<() => HTMLElement | false> = Symbol('DrDialogReturnFocus');

export function canReturnFocus(document: Document, target: HTMLElement | false): target is HTMLElement {
  return target !== false && target.ownerDocument === document && isFocusable(target);
}
