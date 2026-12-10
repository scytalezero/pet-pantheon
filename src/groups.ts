export const groups = [
  { id: 'living', heading: 'Living gods' },
  { id: 'elder', heading: 'Elder Gods' },
  { id: 'titan', heading: 'Titans' },
] as const;

export type GroupId = (typeof groups)[number]['id'];

export function groupHeading(id: string): string {
  return groups.find((group) => group.id === id)?.heading ?? id;
}
