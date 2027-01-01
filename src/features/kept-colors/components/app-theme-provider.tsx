import { ThemeProvider, type ThemeProviderProps } from 'next-themes';
import { useKeptColorsStore } from '../stores/kept-colors-store';

type AppThemeProviderProps = Pick<ThemeProviderProps, 'children' | 'defaultTheme'>;

export function AppThemeProvider({ children, defaultTheme = 'system' }: AppThemeProviderProps) {
	const keepsColors = useKeptColorsStore((state) => state.keepsColors);
	const themeOfToolsAndDrawing = keepsColors ? 'light' : undefined;
	return (
		<ThemeProvider
			attribute="class"
			defaultTheme={defaultTheme}
			enableSystem
			forcedTheme={themeOfToolsAndDrawing}
		>
			{children}
		</ThemeProvider>
	);
}
