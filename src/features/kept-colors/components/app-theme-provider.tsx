import { ThemeProvider, type ThemeProviderProps } from 'next-themes';
import { useKeptColorsStore } from '../stores/kept-colors-store';

type AppThemeProviderProps = Pick<ThemeProviderProps, 'children' | 'defaultTheme'>;

/**
 * Excalidraw has one theme for its tools and the drawing's colors, so the whole
 * window turns light while the open drawing keeps its colors.
 */
export function AppThemeProvider({ children, defaultTheme = 'system' }: AppThemeProviderProps) {
	const keepsColors = useKeptColorsStore((state) => state.keepsColors);
	return (
		<ThemeProvider
			attribute="class"
			defaultTheme={defaultTheme}
			enableSystem
			forcedTheme={keepsColors ? 'light' : undefined}
		>
			{children}
		</ThemeProvider>
	);
}
