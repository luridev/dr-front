export type Reviewer = {
  id: number;
  name: string;
  initials: string;
  team: { name: string };
  owner?: boolean;
  away?: boolean;
};
