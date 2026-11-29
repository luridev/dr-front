export const defaultOverlayCloseOnBackdrop = false;

export const modalHostErrors = {
  inactive: 'Opening a modal requires an active owner and host.',
  missing: 'Opening a modal requires an ancestor <DrModalHost>.',
  invalid: 'Opening a modal requires a mounted <DrModalHost> with a backgroundRoot and a separate, connected portal in the same document. The backgroundRoot cannot be body, html or contain the portal.',
};
