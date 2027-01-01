import { useCallback, useEffect, useState } from 'react';
import { useIsWindowFocused } from '@/hooks/use-is-window-focused';

export function useActiveGif() {
	const isWindowFocused = useIsWindowFocused();
	const [activeSlug, setActiveSlug] = useState<string | null>(null);

	useEffect(() => {
		if (!isWindowFocused) setActiveSlug(null);
	}, [isWindowFocused]);

	const changeActiveGif = useCallback((slug: string, isActive: boolean) => {
		setActiveSlug((current) => {
			if (isActive) return slug;
			return current === slug ? null : current;
		});
	}, []);

	return { activeSlug, changeActiveGif };
}
