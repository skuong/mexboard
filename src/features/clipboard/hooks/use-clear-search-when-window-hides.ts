import { useEffect } from 'react';
import { useIsWindowFocused } from '@/hooks/use-is-window-focused';

export function useClearSearchWhenWindowHides(clearSearch: () => void) {
	const isWindowFocused = useIsWindowFocused();

	useEffect(() => {
		if (!isWindowFocused) clearSearch();
	}, [isWindowFocused, clearSearch]);
}
