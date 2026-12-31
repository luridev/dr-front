import type { CrewMember, Studio } from '@/collections/components/DrGridList/types.support';

export const studios: ReadonlyArray<Studio> = [
  { id: 1, name: 'Atrium', floor: 'Ground floor', seats: 24, equipment: 'Projector and sound system' },
  { id: 2, name: 'Courtyard', floor: 'Ground floor', seats: 16, equipment: 'Outdoor stage', booked: true },
  { id: 3, name: 'Loft', floor: 'First floor', seats: 12, equipment: 'Whiteboard and video link' },
  { id: 4, name: 'Skylight', floor: 'First floor', seats: 8, equipment: 'Recording desk and microphones' },
];

export const crew = [
  { name: 'Avery Hill', team: 'Production' },
  { name: 'Sam Reed', team: 'Production' },
  { name: 'Maya Patel', team: 'Production', away: true },
  { name: 'Alex Chen', team: 'Sound' },
  { name: 'Leah Jones', team: 'Sound' },
  { name: 'Noah Kim', team: 'Sound' },
] as const satisfies ReadonlyArray<CrewMember>;
