import '@protoapps/dr-front/styles.css';
import './dialog.css';
import { createDialogApp } from './dialogHydration';

const background = document.getElementById('hydrated-background');
const choice = document.querySelector('button[role="combobox"][aria-haspopup="listbox"]');
const priority = document.querySelector('button[role="combobox"][aria-haspopup="grid"]');
const languages = document.querySelector('button[aria-haspopup="listbox"]:not([role])');
const description = languages?.getAttribute('aria-describedby');
const summary = description && document.getElementById(description);
const rows = Array.from(document.querySelectorAll('[role="listbox"], [role="option"], [role="group"] [id], [role="grid"], [role="grid"] [id]'),
  element => ({ element, id: element.id }));
const actions = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="grid"] button'));
if (actions.length === 0 || actions.some(button => button.tabIndex !== -1)) {
  throw new Error('Server-rendered grid actions entered the tab order.');
}
createDialogApp().mount('#dialog-app');
if (!choice?.id || document.getElementById(choice.id) !== choice) {
  throw new Error('Hydration replaced the Select or changed its server-rendered ID.');
}
if (!priority?.isConnected || priority.getAttribute('aria-labelledby') !== 'priority-label') {
  throw new Error('Hydration replaced the grid trigger or lost its label.');
}
if (!languages?.id || document.getElementById(languages.id) !== languages ||
    !description || !summary || document.getElementById(description) !== summary ||
    languages.getAttribute('aria-describedby') !== description) {
  throw new Error('Hydration replaced the multiple Select or changed its description.');
}
if (actions.some(button => !button.isConnected || button.tabIndex !== -1)) {
  throw new Error('Hydration replaced a grid action or changed its tab order.');
}
if (rows.length === 0 || rows.some(({ element, id }) => !id || document.getElementById(id) !== element)) {
  throw new Error('Hydration replaced a collection node or changed its server-rendered ID.');
}
if (background == null || document.getElementById('hydrated-background') !== background) {
  throw new Error('The server-rendered dialog background was replaced during hydration.');
}
