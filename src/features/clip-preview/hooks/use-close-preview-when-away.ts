import { useRouterState } from '@tanstack/react-router';
import { useEffect } from 'react';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';
import type { TabValue } from '@/features/tab/lib/tab-catalog';
import { useIsWindowFocused } from '@/hooks/use-is-window-focused';

export function useClosePreviewWhenAway(activeTab: TabValue) {
	const close = usePreviewPaneStore((state) => state.close);
	const isWindowFocused = useIsWindowFocused();
	const isOnTabs = useRouterState({ select: (state) => state.location.pathname === '/' });
	const isAway = !isWindowFocused || !isOnTabs || activeTab !== 'clipboard';

	useEffect(() => {
		if (isAway) void close();
	}, [isAway, close]);
}
