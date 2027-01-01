import { useTheme } from 'next-themes';
import type { Theme } from '@/features/icons/thesvg/thesvg-backdrop';

export function useIconTheme(): Theme {
	const { resolvedTheme } = useTheme();
	return resolvedTheme === 'dark' ? 'dark' : 'light';
}
