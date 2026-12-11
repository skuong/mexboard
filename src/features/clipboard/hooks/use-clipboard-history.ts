import { useState } from 'react';
import { useClipboardHistoryQuery } from '@/features/clipboard/hooks/use-clipboard-history-query';
import type { ClipboardContent } from '@/types/clipboard';

export const useClipboardHistory = (maxItems: number, favoritesFirst: boolean) => {
	const { history, isLoaded, hasMore, loadMore } = useClipboardHistoryQuery(
		maxItems,
		favoritesFirst,
	);

	const [currentContent, setCurrentContent] = useState<ClipboardContent>({
		type: 'empty',
	});

	return {
		history,
		isLoaded,
		hasMore,
		loadMore,
		currentContent,
		setCurrentContent,
	};
};
