import { useQuery } from '@tanstack/react-query';
import { splitIntoWords } from '@/features/icons/lucide/lucide-icon-catalog';

type LucideTagsFile = Readonly<Record<string, readonly string[]>>;

export type LucideTagIndex = ReadonlyMap<string, { id: string; tags: readonly string[] }>;

const NO_TAGS: readonly string[] = [];

export const toLookupKey = (name: string) => name.split('-').join('').toLowerCase();

export function buildLucideTagIndex(tagsFile: LucideTagsFile): LucideTagIndex {
	return new Map(Object.entries(tagsFile).map(([id, tags]) => [toLookupKey(id), { id, tags }]));
}

export async function loadLucideTagIndex(): Promise<LucideTagIndex> {
	return buildLucideTagIndex((await import('lucide-static/tags.json')).default);
}

export function useLucideTags() {
	return useQuery({
		queryKey: ['lucide-tags'],
		queryFn: loadLucideTagIndex,
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: 60_000,
	});
}

export function getLucideIconId(index: LucideTagIndex | undefined, componentName: string): string {
	return (
		index?.get(toLookupKey(componentName))?.id ?? splitIntoWords(componentName).split(' ').join('-')
	);
}

export function getLucideIconTags(index: LucideTagIndex | undefined, componentName: string) {
	return index?.get(toLookupKey(componentName))?.tags ?? NO_TAGS;
}
