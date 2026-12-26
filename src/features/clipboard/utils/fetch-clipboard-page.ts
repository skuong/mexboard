import { type ClipboardsResponse, commands } from '@/bindings';
import { runCommand } from '@/lib/run-command';

export type ClipboardListFilter = {
	/** Already normalized. An empty query doesn't narrow the list. */
	searchQuery: string;
	isPinnedOnly: boolean;
};

type ClipboardPageRequest = ClipboardListFilter & { limit: number; offset: number };

/** One page of the history, the pinned clips, or the search results when there is a query. */
export function fetchClipboardPage(request: ClipboardPageRequest): Promise<ClipboardsResponse> {
	return runCommand(requestPage(request));
}

function requestPage({ limit, offset, searchQuery, isPinnedOnly }: ClipboardPageRequest) {
	if (searchQuery) return commands.searchClipboardItems(searchQuery, isPinnedOnly, limit, offset);
	if (isPinnedOnly) return commands.getPinnedClipboardItems(limit, offset);
	return commands.getAllClipboardItems(limit, offset);
}
