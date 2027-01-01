/** Replaces items that share an id and puts new ones first. */
export function upsertMany<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const byId = new Map(incoming.map((item) => [item.id, item]));
  const known = new Set(current.map((item) => item.id));
  return [
    ...incoming.filter((item) => !known.has(item.id)),
    ...current.map((item) => byId.get(item.id) ?? item),
  ];
}
