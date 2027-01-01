import { commands } from '@/bindings';
import { usePinnedFilterStore } from '@/features/clipboard/stores/pinned-filter-store';
import { fetchClipboardPage } from '@/features/clipboard/utils/fetch-clipboard-page';
import { normalizeSearchQuery } from '@/features/clipboard/utils/normalize-search-query';

export async function pasteTopSearchMatch(query: string): Promise<void> {
	const searchQuery = normalizeSearchQuery(query);
	if (!searchQuery) return;

	const { isPinnedOnly } = usePinnedFilterStore.getState();
	const { items } = await fetchClipboardPage({ limit: 1, offset: 0, searchQuery, isPinnedOnly });
	const topMatch = items[0];
	if (!topMatch) return;

	await commands.pasteClipboardToOtherApp(topMatch.id);
}
