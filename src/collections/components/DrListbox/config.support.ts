import type { Reviewer } from '@/collections/components/DrListbox/types.support';

const design = { name: 'Design' };
const engineering = { name: 'Engineering' };

export const reviewers = [
  { id: 1, name: 'Maya Patel', initials: 'MP', team: design, owner: true },
  { id: 2, name: 'Sam Reed', initials: 'SR', team: engineering },
  { id: 3, name: 'Alex Chen', initials: 'AC', team: design },
  { id: 4, name: 'Leah Jones', initials: 'LJ', team: engineering, away: true },
  { id: 5, name: 'Noah Kim', initials: 'NK', team: engineering },
] as const satisfies ReadonlyArray<Reviewer>;

export const formats = ['Design critique', 'Planning session', 'Research review', 'Team retrospective'];

export const rooms = ['Atrium', 'Cedar', 'Maple', 'Terrace'];

export const topics = ['Accessibility', 'Content', 'Interaction', 'Visual design'];

export const cities = ['Amsterdam', 'Berlin', 'Dublin', 'Lisbon', 'London', 'Madrid', 'Oslo', 'Paris', 'Prague', 'Rome', 'Vienna'];
