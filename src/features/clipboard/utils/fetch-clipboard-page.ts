import { type ClipboardsResponse, commands } from '@/bindings';

type ClipboardPageRequest = {
	limit: number;
	offset: number;
	/** Already normalized. An empty query lists the whole history. */
	searchQuery: string;
};

/** One page of the history, or of the search results when there is a query. */
export async function fetchClipboardPage({
	limit,
	offset,
	searchQuery,
}: ClipboardPageRequest): Promise<ClipboardsResponse> {
	const result = searchQuery
		? await commands.searchClipboardItems(searchQuery, limit, offset)
		: await commands.getAllClipboardItems(limit, offset);

	if (result.status === 'error') throw result.error;

	return result.data;
}
