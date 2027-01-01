import type { OutlineSlide_Serialize, SlideLayout, SlideTheme } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { bulletList } from './layout/bullet-list';
import { cardGrid } from './layout/card-grid';
import { centeredTitle } from './layout/centered-title';
import { headingOnBand } from './layout/heading/heading-on-band';
import { headingOnTop } from './layout/heading/heading-on-top';
import { headingBesideContent, headingUnderRule } from './layout/heading/heading-with-rule';
import type { PlaceHeading } from './layout/heading/slide-heading';
import { SLIDE_MARGIN } from './layout/heading/slide-heading';
import { leftAlignedTitle } from './layout/left-aligned-title';
import { placementOn, placeOnFrame } from './layout/place-on-frame';
import { joinParts, noParts, type PlacedParts, type WrapText } from './layout/placed-parts';
import type { TextRuler } from './text-ruler';
import { inThemeStyle } from './theme/in-theme-style';
import { THEME_STYLES, type ThemeStyle } from './theme/slide-themes';

export type SlidePlan = PlacedParts & { diagramArea: SceneRect | null };

const TITLE_SIZES = { title: 96, section: 80 };
const FILL_THE_WHOLE_WIDTH: readonly SlideLayout[] = ['title', 'section', 'cards', 'diagram'];

export function slideLayout(slide: OutlineSlide_Serialize): SlideLayout {
	if (slide.layout) return slide.layout;
	if (slide.diagram) return 'diagram';
	if (slide.cards?.length) return 'cards';
	return slide.bullets?.length ? 'bullets' : 'title';
}

export function planSlide(
	slide: OutlineSlide_Serialize,
	frame: SceneRect,
	themeName: SlideTheme,
	ruler: TextRuler,
): SlidePlan {
	const theme = THEME_STYLES[themeName];
	const placement = placementOn(frame);
	const { slideArea } = placement;
	const layout = slideLayout(slide);
	if (layout === 'title' || layout === 'section') {
		const title = titleSlide(slide, TITLE_SIZES[layout], slideArea, theme, ruler);
		return { ...placeOnFrame(inThemeStyle(title, theme), placement), diagramArea: null };
	}

	const placeHeading = headingFor(layout, theme);
	const { parts: heading, contentArea } = placeHeading(slide, slideArea, theme, ruler);
	const content = slideContent(slide, layout, contentArea, theme, ruler);
	return {
		...placeOnFrame(inThemeStyle(joinParts(heading, content), theme), placement),
		diagramArea: layout === 'diagram' ? placement.rect(contentArea) : null,
	};
}

function titleSlide(
	slide: OutlineSlide_Serialize,
	titleSize: number,
	slideArea: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	if (theme.isDrawnByHand) {
		return centeredTitle(slide, titleSize, slideArea, wrapIn(theme.titleFont, ruler));
	}
	const width = slideArea.width - 2 * SLIDE_MARGIN;
	return leftAlignedTitle(slide, titleSize, slideArea, width, theme, ruler);
}

export function isTitleBesideContent(layout: SlideLayout, { heading }: ThemeStyle): boolean {
	return heading === 'side' && !FILL_THE_WHOLE_WIDTH.includes(layout);
}

function headingFor(layout: SlideLayout, theme: ThemeStyle): PlaceHeading {
	if (theme.heading === 'band') return headingOnBand;
	if (theme.heading === 'top') return headingOnTop;
	return isTitleBesideContent(layout, theme) ? headingBesideContent : headingUnderRule;
}

function slideContent(
	slide: OutlineSlide_Serialize,
	layout: SlideLayout,
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const wrap = wrapIn(theme.bodyFont, ruler);
	if (layout === 'cards') return cardGrid(slide.cards ?? [], area, wrap);
	if (layout === 'bullets') return bulletList(slide.bullets ?? [], area, wrap);
	return noParts();
}

function wrapIn(font: ThemeStyle['bodyFont'], ruler: TextRuler): WrapText {
	return (text, fontSize, maxWidth) => ruler.wrap(text, fontSize, maxWidth, font);
}
