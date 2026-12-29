import type { LibraryItemList_Deserialize, ListLibraryItemsParams_Serialize } from '@/bindings';
import type { LibraryEntry } from '@/features/drawing-library/lib/library-entries';
import { readLibraryEntries } from '@/features/drawing-library/lib/read-library-entries';
import { rankByWords } from '@/utils/rank-by-words';
import { describeLibraryEntry } from './describe-library-entry';

const DEFAULT_LIMIT = 50;
const MOST_ITEMS = 200;

export async function listLibraryItems({
	search,
	limit,
	offset,
}: ListLibraryItemsParams_Serialize): Promise<LibraryItemList_Deserialize> {
	const matching = searchEntries(await readLibraryEntries(), search);
	const start = offset ?? 0;
	const count = Math.min(Math.max(limit ?? DEFAULT_LIMIT, 1), MOST_ITEMS);
	return {
		items: matching.slice(start, start + count).map(describeLibraryEntry),
		total: matching.length,
	};
}

export function searchEntries(
	entries: readonly LibraryEntry[],
	search: string | null | undefined,
): readonly LibraryEntry[] {
	if (!search?.trim()) return entries;
	return rankByWords(entries, search, ({ name, text }) => ({ name: name ?? '', tags: [text] }));
}
