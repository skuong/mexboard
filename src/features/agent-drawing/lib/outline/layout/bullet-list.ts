import type { OutlineBullet } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { heightOf, LINE_HEIGHT, type PlacedParts, placeText, type WrapText } from './placed-parts';

const LARGEST_FONT = 40;
const SMALLEST_FONT = 24;
const GAP_IN_FONT_SIZES = 0.6;
const ICON_IN_FONT_SIZES = 1.35;
const DOT_IN_FONT_SIZES = 0.92;
const WRAPPED_LINE_INDENT = '   ';

/** Shrinks the text, down to 24 px on a full-size frame, until every bullet fits. */
export function bulletList(
	bullets: readonly OutlineBullet[],
	area: SceneRect,
	unit: number,
	wrap: WrapText,
): PlacedParts {
	const hasIcons = bullets.some((bullet) => typeof bullet !== 'string');
	for (let fontSize = LARGEST_FONT * unit; ; fontSize -= 2 * unit) {
		const list = placeBullets(bullets, area, fontSize, hasIcons, wrap);
		if (list.height <= area.height || fontSize <= SMALLEST_FONT * unit) return list;
	}
}

function placeBullets(
	bullets: readonly OutlineBullet[],
	area: SceneRect,
	fontSize: number,
	hasIcons: boolean,
	wrap: WrapText,
): PlacedParts & { height: number } {
	const list: PlacedParts = { texts: [], icons: [] };
	const iconSize = ICON_IN_FONT_SIZES * fontSize;
	const gap = GAP_IN_FONT_SIZES * fontSize;
	const textX = area.x + (hasIcons ? iconSize + gap : 0);
	const textWidth = area.x + area.width - textX - fontSize;
	let top = area.y;
	bullets.forEach((bullet, item) => {
		const withIcon = typeof bullet === 'string' ? null : bullet;
		const lines = wrap(withIcon?.text ?? String(bullet), fontSize, textWidth);
		const shownLines = withIcon ? lines : lines.map(withDotOrIndent);
		const textHeight = heightOf(lines, fontSize);
		const rowHeight = withIcon ? Math.max(textHeight, iconSize) : textHeight;
		const y = lines.length === 1 ? top + (rowHeight - textHeight) / 2 : top;
		const x = hasIcons && !withIcon ? textX - DOT_IN_FONT_SIZES * fontSize : textX;
		list.texts.push(placeText('bullet', shownLines, fontSize, { x, y }, { item }));
		if (withIcon) {
			const firstLineMiddle = y + (fontSize * LINE_HEIGHT) / 2;
			const iconArea = { x: area.x, y: firstLineMiddle - iconSize / 2 };
			list.icons.push({
				icon: withIcon.icon,
				area: { ...iconArea, width: iconSize, height: iconSize },
				item,
			});
		}
		top += rowHeight + gap;
	});
	return { ...list, height: top - gap - area.y };
}

const withDotOrIndent = (line: string, index: number) =>
	index === 0 ? `• ${line}` : `${WRAPPED_LINE_INDENT}${line}`;
