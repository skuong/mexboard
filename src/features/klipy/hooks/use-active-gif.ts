import { useCallback, useEffect, useState } from 'react';
import { useIsWindowFocused } from '@/hooks/use-is-window-focused';

/**
 * The GIF that is pointed at or focused, which plays its motion preview.
 * Hiding the window stops it, since no pointer leaves a hidden cell.
 */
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
