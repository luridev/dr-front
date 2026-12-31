export type Studio = {
  id: number;
  name: string;
  floor: string;
  seats: number;
  equipment: string;
  booked?: boolean;
};

export type StudioDetailsProps = {
  studio: Studio;
  disabled: boolean;
};

export type CrewMember = {
  name: string;
  team: string;
  away?: boolean;
};
