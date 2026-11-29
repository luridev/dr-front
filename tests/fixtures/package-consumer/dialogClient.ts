import '@protoapps/dr-front/styles.css';
import './dialog.css';
import { createDialogApp } from './dialogHydration';

const background = document.getElementById('hydrated-background');
createDialogApp().mount('#dialog-app');
if (background == null || document.getElementById('hydrated-background') !== background) {
  throw new Error('The server-rendered dialog background was replaced during hydration.');
}
