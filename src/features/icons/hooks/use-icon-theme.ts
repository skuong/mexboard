import { useTheme } from 'next-themes';
import type { Theme } from '@/features/icons/thesvg/thesvg-backdrop';

/** The theme the app is showing now, resolved from "system" when needed. */
export function useIconTheme(): Theme {
	const { resolvedTheme } = useTheme();
	return resolvedTheme === 'dark' ? 'dark' : 'light';
}
