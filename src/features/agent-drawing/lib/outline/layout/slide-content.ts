import type { OutlineSlide_Serialize, SlideLayout } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { readPicture } from '../picture/read-picture';
import type { TextRuler } from '../text-ruler';
import type { ThemeStyle } from '../theme/slide-themes';
import { bigNumber } from './blocks/big-number';
import { comparison } from './blocks/comparison';
import { stepList } from './blocks/step-list';
import { bulletList } from './bullet-list';
import { cardGrid } from './card-grid';
import { placeChart } from './charts/chart';
import { labeledPicture } from './picture/labeled-picture';
import { noParts, type PlacedParts } from './placed-parts';
import { wrapInFont } from './wrap-in-font';

export function slideContent(
	slide: OutlineSlide_Serialize,
	layout: SlideLayout,
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const wrap = wrapInFont(theme.bodyFont, ruler);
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
