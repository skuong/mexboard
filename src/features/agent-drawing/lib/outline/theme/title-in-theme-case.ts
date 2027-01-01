import type { ThemeStyle } from './slide-themes';

type ThemedTitle = { words: string; wordsBeforeCapitals?: string };

export function titleInThemeCase(
	title: string | null | undefined,
	{ hasCapitalTitles }: ThemeStyle,
): ThemedTitle {
	const words = title ?? '';
	return hasCapitalTitles ? { words: words.toUpperCase(), wordsBeforeCapitals: words } : { words };
}
