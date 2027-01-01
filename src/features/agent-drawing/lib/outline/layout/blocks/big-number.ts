import type { OutlineNumber_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { heightOf, noParts, type PlacedParts, placeText } from '../placed-parts';

const LARGEST_SIZE = 330;
const WIDTH_AT_ONE_PIXEL = 100;
const LABEL_SIZE = 54;
const DETAIL_SIZE = 36;
const GAP = 14;

export function bigNumber(
	{ value, label, detail }: OutlineNumber_Serialize,
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const { numberFont, bodyFont } = theme;
	const widthPerPixel = ruler.widthOf(value, WIDTH_AT_ONE_PIXEL, numberFont) / WIDTH_AT_ONE_PIXEL;
	const size = Math.min(LARGEST_SIZE, area.width / widthPerPixel, area.height * 0.5);
	const labelLines = ruler.wrap(label, LABEL_SIZE, area.width, bodyFont);
	const detailLines = detail ? ruler.wrap(detail, DETAIL_SIZE, area.width, bodyFont) : [];
	const numberHeight = heightOf([value], size, numberFont);
	const labelTop = numberHeight + GAP;
	const detailTop = labelTop + heightOf(labelLines, LABEL_SIZE) + GAP;
	const height = detailTop + heightOf(detailLines, DETAIL_SIZE);
	const top = theme.heading === 'side' ? area.y : area.y + Math.max(0, area.height - height) / 2;
	const at = (down: number) => ({ x: area.x, y: top + down });
	const texts = [
		placeText('number', [value], size, at(0), { font: numberFont, color: theme.accent }),
		placeText('number', labelLines, LABEL_SIZE, at(labelTop)),
		placeText('number', detailLines, DETAIL_SIZE, at(detailTop), { color: theme.muted }),
	];
	return { ...noParts(), texts: texts.filter(({ text }) => text) };
}
