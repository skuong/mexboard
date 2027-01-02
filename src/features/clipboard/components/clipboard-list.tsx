import { load } from '@tauri-apps/plugin-store';
import { useEffect, useMemo, useRef } from 'react';
import { EmptyState } from '@/components/clipboard-empty-state';
import { ClipboardItemSkeletonList } from '@/components/clipboard-item-skeleton';
import { usePreviewPaneShortcuts } from '@/features/clip-preview/hooks/use-preview-pane-shortcuts';
import { InfiniteScrollSentinelListItem } from '@/features/clipboard/components/infinite-scroll-sentinel-list-item';
import { SortableClipboardItem } from '@/features/clipboard/components/sortable-clipboard-item';
import { useClearSelectionOnNewList } from '@/features/clipboard/hooks/use-clear-selection-on-new-list';
import { useClipboardListKeys } from '@/features/clipboard/hooks/use-clipboard-list-keys';
import { useClipboardListQuery } from '@/features/clipboard/hooks/use-clipboard-list-query';
import { useQuickPasteShortcuts } from '@/features/clipboard/hooks/use-quick-paste-shortcuts';
import { useRefreshHistoryOnChange } from '@/features/clipboard/hooks/use-refresh-history-on-change';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { useClipboardPerPageLimitStore } from '@/features/clipboard/stores/use-clipboard-per-page-limit-store';

export const ClipboardList = () => {
	const { perPageLimit, setPerPageLimit } = useClipboardPerPageLimitStore();
	const { data, isPending, hasNextPage, searchQuery, isPinnedOnly } = useClipboardListQuery();
	useRefreshHistoryOnChange();

	const listRef = useRef<HTMLUListElement>(null);
	const clipboards = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);
	const clipboardIds = useMemo(() => clipboards.map((clipboard) => clipboard.id), [clipboards]);
	const setListedIds = useSelectedClipboardItemStore((state) => state.setListedIds);
	useEffect(() => setListedIds(clipboardIds), [clipboardIds, setListedIds]);
	useClipboardListKeys(listRef);
	useQuickPasteShortcuts(listRef);
	usePreviewPaneShortcuts(listRef, clipboardIds);
	useClearSelectionOnNewList({ searchQuery, isPinnedOnly });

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

	if (isPending) {
		return <ClipboardItemSkeletonList />;
	}

	if (clipboards.length === 0) {
		return <EmptyState />;
	}

	return (
		<ul ref={listRef} className="grid grid-cols-1 gap-3 px-4 pt-1 @3xl:grid-cols-2">
			{clipboards.map((clipboard) => (
				<SortableClipboardItem key={clipboard.id} item={clipboard} />
			))}

			{hasNextPage && <InfiniteScrollSentinelListItem />}
		</ul>
	);
};
