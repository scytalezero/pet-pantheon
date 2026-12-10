import { getCollection, type CollectionEntry } from 'astro:content';

function entryLabel(god: CollectionEntry<'gods'>): string {
  return god.filePath ?? god.id;
}

/**
 * Every god Astro loaded. A repeated slug fails the build and names each file,
 * including ones in subfolders or with quoted keys and trailing comments.
 */
export async function getGods(): Promise<CollectionEntry<'gods'>[]> {
  const gods = await getCollection('gods');
  const bySlug = new Map<string, string[]>();

  for (const god of gods) {
    const owners = bySlug.get(god.data.slug) ?? [];
    owners.push(entryLabel(god));
    bySlug.set(god.data.slug, owners);
  }

  const duplicates = [...bySlug.entries()].filter(([, owners]) => owners.length > 1);
  if (duplicates.length === 0) return gods;

  const details = duplicates
    .map(([slug, owners]) => `"${slug}" in ${owners.join(' and ')}`)
    .join('; ');
  throw new Error(
    `Duplicate god slug${duplicates.length === 1 ? '' : 's'}: ${details}. Each slug must be unique.`,
  );
}
