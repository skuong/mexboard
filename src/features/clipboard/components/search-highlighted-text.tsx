import { useClipboardSearchQueryStore } from '@/features/clipboard/stores/clipboard-search-query-store';
import { splitBySearchMatches } from '@/features/clipboard/utils/split-by-search-matches';

/** Shows `text` with the words of the current clipboard search highlighted. */
export function SearchHighlightedText({ text }: { text: string }) {
	const searchQuery = useClipboardSearchQueryStore((state) => state.searchQuery);
	if (!searchQuery.trim()) return text;

	return splitBySearchMatches(text, searchQuery).map((part, index) =>
		part.isMatch ? (
			// biome-ignore lint/suspicious/noArrayIndexKey: the parts never reorder
			<mark key={index} className="rounded-sm bg-amber-200 text-inherit dark:bg-amber-500/40">
				{part.text}
			</mark>
		) : (
			part.text
		),
	);
}
