import type { OutlineSlide_Serialize, SlideLayout, SlideTheme } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { placesOwnTitle } from './free-drawing/shape-kinds';
import { headingOnBand } from './layout/heading/heading-on-band';
import { headingOnTop } from './layout/heading/heading-on-top';
import { headingBesideContent, headingUnderRule } from './layout/heading/heading-with-rule';
import { noHeading } from './layout/heading/no-heading';
import type { PlaceHeading } from './layout/heading/slide-heading';
import { placementOn, placeOnFrame } from './layout/place-on-frame';
import { joinParts, noParts, type PlacedParts } from './layout/placed-parts';
import { slideContent } from './layout/slide-content';
import { titleSlide } from './layout/title-slide';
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
	'free',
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
	if (slide.bullets?.length) return 'bullets';
	return slide.shapes?.length ? 'free' : 'title';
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
	const hasOwnTitlePlace = placesOwnTitle(slide);
	if (layout === 'title' || layout === 'section') {
		const title = hasOwnTitlePlace
			? noParts()
			: titleSlide(slide, TITLE_SIZES[layout], slideArea, theme, ruler);
		return { ...placeOnFrame(inThemeStyle(title, theme), placement), diagramArea: null };
	}

	const placeHeading = hasOwnTitlePlace ? noHeading : headingFor(layout, theme);
	const { parts: heading, contentArea } = placeHeading(slide, slideArea, theme, ruler);
	const content = slideContent(slide, layout, contentArea, theme, ruler);
	return {
		...placeOnFrame(inThemeStyle(joinParts(heading, content), theme), placement),
		diagramArea: layout === 'diagram' ? placement.rect(contentArea) : null,
	};
}

export function isTitleBesideContent(layout: SlideLayout, { heading }: ThemeStyle): boolean {
	return heading === 'side' && !FILL_THE_WHOLE_WIDTH.includes(layout);
}

function headingFor(layout: SlideLayout, theme: ThemeStyle): PlaceHeading {
	if (theme.heading === 'band') return headingOnBand;
	if (theme.heading === 'top') return headingOnTop;
	return isTitleBesideContent(layout, theme) ? headingBesideContent : headingUnderRule;
}
