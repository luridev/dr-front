import '@protoapps/dr-front/styles.css';
import './dialog.css';
import { createDialogApp } from './dialogHydration';

const background = document.getElementById('hydrated-background');
const rows = Array.from(document.querySelectorAll('[role="listbox"], [role="option"], [role="group"] [id]'),
  element => ({ element, id: element.id }));
createDialogApp().mount('#dialog-app');
if (rows.length === 0 || rows.some(({ element, id }) => !id || document.getElementById(id) !== element)) {
  throw new Error('Hydration replaced a listbox node or changed its server-rendered ID.');
}
if (background == null || document.getElementById('hydrated-background') !== background) {
  throw new Error('The server-rendered dialog background was replaced during hydration.');
}
