export function findChanges<T extends object>(current: T, edited: T): Partial<T> | null {
  const keys = Object.keys(edited) as (keyof T)[];
  const changes = keys.filter((key) => edited[key] !== current[key]);
  if (changes.length === 0) return null;
  return Object.fromEntries(changes.map((key) => [key, edited[key]])) as Partial<T>;
}
