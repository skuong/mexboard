import type { OutlineSlide_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../text-ruler';
import type { ThemeStyle } from '../theme/slide-themes';
import { titleInThemeCase } from '../theme/title-in-theme-case';
import { SLIDE_MARGIN } from './heading/slide-heading';
import { heightOf, type PlacedParts, type PlacedShape, placeText } from './placed-parts';

const SUBTITLE_SIZE = 40;
const ICON_SIZE = 130;
const GAP = 40;
const ACCENT_BAR = { width: 150, height: 12 };

export function leftAlignedTitle(
	slide: OutlineSlide_Serialize,
	titleSize: number,
	slideArea: SceneRect,
	width: number,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const { title, subtitle, icon } = slide;
	const { words, wordsBeforeCapitals } = titleInThemeCase(title, theme);
	const titleLines = ruler.wrap(words, titleSize, width, theme.titleFont);
	const subtitleLines = subtitle ? ruler.wrap(subtitle, SUBTITLE_SIZE, width, theme.bodyFont) : [];

	const iconHeight = icon ? ICON_SIZE + GAP : 0;
	const titleHeight = heightOf(titleLines, titleSize, theme.titleFont);
	const subtitleHeight = subtitle ? GAP + heightOf(subtitleLines, SUBTITLE_SIZE) : 0;
	const height = iconHeight + titleHeight + GAP + ACCENT_BAR.height + subtitleHeight;
	const top = (slideArea.height - height) / 2;
	const barTop = top + iconHeight + titleHeight + GAP;
	const at = (y: number) => ({ x: SLIDE_MARGIN, y });

	const titleText = placeText('title', titleLines, titleSize, at(top + iconHeight), {
		wordsBeforeCapitals,
	});
	const subtitleText = placeText(
		'subtitle',
		subtitleLines,
		SUBTITLE_SIZE,
		at(barTop + ACCENT_BAR.height + GAP),
		{ color: theme.heading === 'band' ? theme.ink : theme.muted },
	);
	return {
		texts: [titleText, subtitleText].filter(({ text }) => text),
		icons: icon ? [{ icon, area: { ...at(top), width: ICON_SIZE, height: ICON_SIZE } }] : [],
		shapes: [
			...coverColor(slideArea, theme),
			{
				role: 'decoration',
				shape: { kind: 'rectangle', ...at(barTop), ...ACCENT_BAR, fill: theme.accent },
			},
		],
	};
}

function coverColor(slideArea: SceneRect, { heading, soft }: ThemeStyle): PlacedShape[] {
	if (heading !== 'band') return [];
	return [{ role: 'decoration', shape: { kind: 'rectangle', ...slideArea, fill: soft } }];
}
