import type { Place } from '@/forms/components/DrAutocomplete/DrAutocompleteContract/types.support';

export const places = [
  { code: 'LHR', name: 'London' },
  { code: 'LGW', name: 'London', locked: true },
  { code: 'LCY', name: 'London' },
  { code: 'LIS', name: 'Lisbon' },
] as const satisfies ReadonlyArray<Place>;
