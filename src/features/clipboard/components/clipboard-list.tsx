import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { load } from '@tauri-apps/plugin-store';
import { useEffect } from 'react';
import { EmptyState } from '@/components/clipboard-empty-state';
import { InfiniteScrollSentinelListItem } from '@/features/clipboard/components/infinite-scroll-sentinel-list-item';
import { SortableClipboardItem } from '@/features/clipboard/components/sortable-clipboard-item';
import { useClipboardListQuery } from '@/features/clipboard/hooks/use-clipboard-list-query';
import { useClipboardPerPageLimitStore } from '@/features/clipboard/stores/use-clipboard-per-page-limit-store';

export const ClipboardList = () => {
	const { perPageLimit, setPerPageLimit } = useClipboardPerPageLimitStore();
	const { data, hasNextPage, refetch, isSearching } = useClipboardListQuery();

	useEffect(() => {
		// New clips from other devices, and history changes made with `mxb`.
		const currentWindow = getCurrentWebviewWindow();
		const stopListening = [
			currentWindow.listen('ws::new-clipboard', () => refetch()),
			currentWindow.listen('clipboard::history-changed', () => refetch()),
		];
		return () => {
			for (const listening of stopListening) {
				void listening.then((unlisten) => unlisten());
			}
		};
	}, [refetch]);

	useEffect(() => {
		const getPerPageLimitFromTauriStore = async () => {
			const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
			const limit = await store.get<number>('clipboardPerPageLimit');
			if (limit && perPageLimit !== limit) {
				setPerPageLimit(limit);
			}
		};

		getPerPageLimitFromTauriStore();
	}, [perPageLimit, setPerPageLimit]);

	const clipboards = data?.pages.flatMap((page) => page.items) ?? [];

	if (clipboards.length === 0) {
		return <EmptyState isSearching={isSearching} />;
	}

	return (
		<ul className="grid grid-cols-1 gap-3 px-4 pt-1 md:grid-cols-2">
			{clipboards.map((clipboard) => (
				<SortableClipboardItem key={clipboard.id} item={clipboard} />
			))}

			{hasNextPage && <InfiniteScrollSentinelListItem />}
		</ul>
	);
};
