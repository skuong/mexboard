import { commands } from '@/bindings';
import { usePinnedFilterStore } from '@/features/clipboard/stores/pinned-filter-store';
import { fetchClipboardPage } from '@/features/clipboard/utils/fetch-clipboard-page';
import { normalizeSearchQuery } from '@/features/clipboard/utils/normalize-search-query';

/**
 * Pastes the newest listed clip that matches `query` into the app the user
 * came from. Searches again instead of reading the list, so it also works when
 * Enter is pressed before the list has caught up with the typing.
 */
export async function pasteTopSearchMatch(query: string): Promise<void> {
	const searchQuery = normalizeSearchQuery(query);
	if (!searchQuery) return;

	const { isPinnedOnly } = usePinnedFilterStore.getState();
	const { items } = await fetchClipboardPage({ limit: 1, offset: 0, searchQuery, isPinnedOnly });
	const topMatch = items[0];
	if (!topMatch) return;

	await commands.pasteClipboardToOtherApp(topMatch.id);
}
