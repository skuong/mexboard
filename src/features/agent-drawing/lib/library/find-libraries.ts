import type { FindLibrariesParams_Serialize, FoundLibraries_Deserialize } from '@/bindings';
import type { CatalogLibrary } from '@/features/drawing-library/lib/library-catalog';
import { rankByWords } from '@/utils/rank-by-words';
import { loadLibraryCatalog } from './load-library-catalog';

const DEFAULT_LIMIT = 5;
const MOST_RESULTS = 20;
const SHOWN_ITEM_NAMES = 20;

export async function findLibraries({
	query,
	limit,
}: FindLibrariesParams_Serialize): Promise<FoundLibraries_Deserialize> {
	const catalog = await loadLibraryCatalog();
	const count = Math.min(Math.max(limit ?? DEFAULT_LIMIT, 1), MOST_RESULTS);
	return { libraries: rankLibraries(catalog, query).slice(0, count).map(describeLibrary) };
}

export function rankLibraries(catalog: readonly CatalogLibrary[], query: string): CatalogLibrary[] {
	return rankByWords(catalog, query, ({ name, description, itemNames }) => ({
		name,
		tags: [description, ...itemNames],
	}));
}

function describeLibrary({ source, name, description, authors, itemNames }: CatalogLibrary) {
	return {
		source,
		name: name.trim(),
		description: description.replace(/\s+/g, ' ').trim(),
		authors: authors.map((author) => author.name),
		itemNames: itemNames.slice(0, SHOWN_ITEM_NAMES),
		namedItems: itemNames.length,
	};
}
