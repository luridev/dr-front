export const galleryCities = ['London', 'Paris', 'Tokyo', 'New York'];
export const galleryEmptyItems: ReadonlyArray<string> = [];

export const deliveryOptions = [
  { name: 'Standard', estimate: '3–5 days' },
  { name: 'Express', estimate: '1–2 days' },
  { name: 'Pickup', estimate: 'Today' },
] as const;

export const timeZones = Intl.supportedValuesOf('timeZone');
