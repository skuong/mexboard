import type { OutlineSlide_Serialize, SlideLayout, SlideTheme } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { bigNumber } from './layout/blocks/big-number';
import { comparison } from './layout/blocks/comparison';
import { stepList } from './layout/blocks/step-list';
import { bulletList } from './layout/bullet-list';
import { cardGrid } from './layout/card-grid';
import { centeredTitle } from './layout/centered-title';
import { placeChart } from './layout/charts/chart';
import { headingOnBand } from './layout/heading/heading-on-band';
import { headingOnTop } from './layout/heading/heading-on-top';
import { headingBesideContent, headingUnderRule } from './layout/heading/heading-with-rule';
import type { PlaceHeading } from './layout/heading/slide-heading';
import { SLIDE_MARGIN } from './layout/heading/slide-heading';
import { leftAlignedTitle } from './layout/left-aligned-title';
import { labeledPicture } from './layout/picture/labeled-picture';
import { placementOn, placeOnFrame } from './layout/place-on-frame';
import { joinParts, noParts, type PlacedParts, type WrapText } from './layout/placed-parts';
import { titleBesidePicture } from './layout/title-beside-picture';
import { readPicture } from './picture/read-picture';
import type { TextRuler } from './text-ruler';
import { inThemeStyle } from './theme/in-theme-style';
import { THEME_STYLES, type ThemeStyle } from './theme/slide-themes';

export type SlidePlan = PlacedParts & { diagramArea: SceneRect | null };

const TITLE_SIZES = { title: 96, section: 80 };
const FILL_THE_WHOLE_WIDTH: readonly SlideLayout[] = [
	'title',
	'section',
	'cards',
	'diagram',
	'picture',
];

export function slideLayout(slide: OutlineSlide_Serialize): SlideLayout {
	if (slide.layout) return slide.layout;
	if (slide.picture) return 'picture';
	if (slide.chart) return 'chart';
	if (slide.number) return 'number';
	if (slide.compare) return 'compare';
	if (slide.steps?.length) return 'steps';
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
	if (slide.picture) return titleBesidePicture(slide, titleSize, slideArea, theme, ruler);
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
	const { cards = [], bullets = [], chart, number, compare, steps = [], picture } = slide;
	if (layout === 'cards') return cardGrid(cards, area, wrap);
	if (layout === 'bullets') return bulletList(bullets, area, wrap);
	if (layout === 'chart' && chart) return placeChart(chart, area, theme, ruler);
	if (layout === 'number' && number) return bigNumber(number, area, theme, ruler);
	if (layout === 'compare' && compare) return comparison(compare, area, theme, ruler);
	if (layout === 'picture' && picture) {
		const drawing = readPicture(picture.drawing);
		return labeledPicture(drawing, picture.labels ?? [], area, theme, ruler);
	}
	if (layout === 'steps' && steps.length > 0) return stepList(steps, area, theme, ruler);
	return noParts();
}

function wrapIn(font: ThemeStyle['bodyFont'], ruler: TextRuler): WrapText {
	return (text, fontSize, maxWidth) => ruler.wrap(text, fontSize, maxWidth, font);
}
