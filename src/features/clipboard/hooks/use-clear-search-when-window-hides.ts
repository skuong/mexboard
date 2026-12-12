import { useEffect } from 'react';
import { useIsWindowFocused } from '@/hooks/use-is-window-focused';

/**
 * Calls `clearSearch` when the window hides (it hides as soon as it loses
 * focus, for example after a paste), so it opens on the full history.
 */
export function useClearSearchWhenWindowHides(clearSearch: () => void) {
	const isWindowFocused = useIsWindowFocused();

	useEffect(() => {
		if (!isWindowFocused) clearSearch();
	}, [isWindowFocused, clearSearch]);
}
