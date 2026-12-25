import { useQuery } from '@tanstack/react-query';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { fetchClipboardPage } from '@/features/clipboard/utils/fetch-clipboard-page';

async function countClips(isPinnedOnly: boolean): Promise<number> {
	const page = await fetchClipboardPage({ limit: 1, offset: 0, searchQuery: '', isPinnedOnly });
	return page.total;
}

/** Whether the history holds clips that clearing it would remove, which leaves out pinned ones. */
export function useHasUnpinnedClips(): boolean {
	const { data } = useQuery({
		queryKey: [QUERY_KEY.CLIPBOARDS, 'has-unpinned'],
		queryFn: async () => {
			const [allClips, pinnedClips] = await Promise.all([countClips(false), countClips(true)]);
			return allClips > pinnedClips;
		},
		refetchOnWindowFocus: false,
	});

	return data ?? false;
}
