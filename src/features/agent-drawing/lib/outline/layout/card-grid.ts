import type { OutlineCard_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { heightOf, type PlacedParts, placeText, type WrapText } from './placed-parts';

const MOST_IN_ONE_ROW = 4;
const GAP = 60;
const ICON_HEIGHT = 150;
const ICON_WIDEST = 300;
const GAP_UNDER_ICON = 40;
const TITLE_SIZE = 44;
const TEXT_SIZE = 32;
const SMALLEST_SCALE = 0.6;

/** Cards side by side, in the middle of the area, smaller when they don't fit. */
export function cardGrid(
	cards: readonly OutlineCard_Serialize[],
	area: SceneRect,
	unit: number,
	wrap: WrapText,
): PlacedParts {
	for (let scale = 1; ; scale -= 0.05) {
		const grid = placeCards(cards, area, unit * scale, wrap);
		if (grid.height > area.height && scale > SMALLEST_SCALE) continue;
		const down = Math.max(0, (area.height - grid.height) / 2);
		return {
			texts: grid.texts.map((text) => ({ ...text, y: text.y + down })),
			icons: grid.icons.map((icon) => ({
				...icon,
				area: { ...icon.area, y: icon.area.y + down },
			})),
		};
	}
}

function placeCards(
	cards: readonly OutlineCard_Serialize[],
	area: SceneRect,
	unit: number,
	wrap: WrapText,
): PlacedParts & { height: number } {
	const grid: PlacedParts = { texts: [], icons: [] };
	const gap = GAP * unit;
	const columns = cards.length <= MOST_IN_ONE_ROW ? cards.length : Math.ceil(cards.length / 2);
	const width = (area.width - gap * (columns - 1)) / columns;
	const iconHeight = cards.some(({ icon }) => icon) ? ICON_HEIGHT * unit : 0;
	const titleTop = iconHeight ? iconHeight + GAP_UNDER_ICON * unit : 0;
	let top = area.y;
	let rowHeight = 0;
	cards.forEach(({ icon, title, text }, item) => {
		const column = item % columns;
		if (item > 0 && column === 0) {
			top += rowHeight + gap;
			rowHeight = 0;
		}
		const x = area.x + column * (width + gap);
		const titleLines = wrap(title, TITLE_SIZE * unit, width);
		const textLines = text ? wrap(text, TEXT_SIZE * unit, width) : [];
		const textTop = titleTop + heightOf(titleLines, TITLE_SIZE * unit) + (GAP / 4) * unit;
		const height = textTop + heightOf(textLines, TEXT_SIZE * unit);
		const inCard = { item, centerIn: { x, y: top, width, height } };
		if (icon) {
			const iconWidth = Math.min(width, ICON_WIDEST * unit);
			const iconX = x + (width - iconWidth) / 2;
			grid.icons.push({
				icon,
				item,
				area: { x: iconX, y: top, width: iconWidth, height: iconHeight },
			});
		}
		grid.texts.push(
			placeText('cardTitle', titleLines, TITLE_SIZE * unit, { x, y: top + titleTop }, inCard),
		);
		if (textLines.length > 0) {
			const position = { x, y: top + textTop };
			grid.texts.push(placeText('cardText', textLines, TEXT_SIZE * unit, position, inCard));
		}
		rowHeight = Math.max(rowHeight, height);
	});
	return { ...grid, height: top + rowHeight - area.y };
}
