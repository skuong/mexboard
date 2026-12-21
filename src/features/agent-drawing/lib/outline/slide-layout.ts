import type { OutlineSlide_Serialize, SlideLayout } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { PartRole } from './outline-part';

/** Excalidraw's line height for its hand-drawn font. */
export const LINE_HEIGHT = 1.25;

export type WrapText = (text: string, fontSize: number, maxWidth: number) => string[];

/** One text element of a slide, placed in scene coordinates. */
export type PlacedText = {
	role: Extract<PartRole, 'title' | 'subtitle' | 'bullet'>;
	text: string;
	fontSize: number;
	x: number;
	y: number;
	/** Centered text is moved into place once its width is measured. */
	centerIn: SceneRect | null;
};

export type SlidePlan = { texts: PlacedText[]; diagramArea: SceneRect | null };

/** The layout an outline slide asks for, or the one its content suggests. */
export function slideLayout(slide: OutlineSlide_Serialize): SlideLayout {
	if (slide.layout) return slide.layout;
	if (slide.diagram) return 'diagram';
	return slide.bullets?.length ? 'bullets' : 'title';
}

/** Where each piece of the slide goes, sized for a 1600 x 900 frame and scaled to this one. */
export function planSlide(
	slide: OutlineSlide_Serialize,
	rect: SceneRect,
	wrap: WrapText,
): SlidePlan {
	const layout = slideLayout(slide);
	const unit = rect.width / 1600;
	const margin = 100 * unit;
	const width = rect.width - 2 * margin;
	if (layout === 'title' || layout === 'section') {
		return { texts: centeredTitle(slide, layout, rect, width, unit, wrap), diagramArea: null };
	}

	const texts: PlacedText[] = [];
	let top = rect.y + 80 * unit;
	if (slide.title) {
		const titleSize = 64 * unit;
		const lines = wrap(slide.title, titleSize, width);
		texts.push(placed('title', lines, titleSize, rect.x + margin, top));
		top += lines.length * titleSize * LINE_HEIGHT + 60 * unit;
	}
	const bottom = rect.y + rect.height - 80 * unit;
	const area = { x: rect.x + margin, y: top, width, height: Math.max(0, bottom - top) };
	if (layout === 'diagram') return { texts, diagramArea: area };
	return {
		texts: [...texts, ...bullets(slide.bullets ?? [], area, unit, wrap)],
		diagramArea: null,
	};
}

function centeredTitle(
	slide: OutlineSlide_Serialize,
	layout: 'title' | 'section',
	rect: SceneRect,
	width: number,
	unit: number,
	wrap: WrapText,
): PlacedText[] {
	const titleSize = (layout === 'title' ? 96 : 80) * unit;
	const subtitleSize = 44 * unit;
	const titleLines = slide.title ? wrap(slide.title, titleSize, width) : [];
	const subtitleLines = slide.subtitle ? wrap(slide.subtitle, subtitleSize, width) : [];
	const gap = titleLines.length && subtitleLines.length ? 40 * unit : 0;
	const titleHeight = titleLines.length * titleSize * LINE_HEIGHT;
	const total = titleHeight + gap + subtitleLines.length * subtitleSize * LINE_HEIGHT;
	const top = rect.y + (rect.height - total) / 2;
	const texts: PlacedText[] = [];
	if (titleLines.length)
		texts.push({ ...placed('title', titleLines, titleSize, rect.x, top), centerIn: rect });
	if (subtitleLines.length) {
		const subtitleTop = top + titleHeight + gap;
		texts.push({
			...placed('subtitle', subtitleLines, subtitleSize, rect.x, subtitleTop),
			centerIn: rect,
		});
	}
	return texts;
}

/** Shrinks the text, down to 24 px on a full-size frame, until every bullet fits. */
function bullets(items: string[], area: SceneRect, unit: number, wrap: WrapText): PlacedText[] {
	for (let fontSize = 40 * unit; ; fontSize -= 2 * unit) {
		const indent = '   ';
		const wrapped = items.map((item) =>
			wrap(item, fontSize, area.width - fontSize).map((line, index) =>
				index === 0 ? `• ${line}` : `${indent}${line}`,
			),
		);
		const gap = 0.6 * fontSize;
		const heights = wrapped.map((lines) => lines.length * fontSize * LINE_HEIGHT);
		const total = heights.reduce((sum, height) => sum + height + gap, 0) - gap;
		if (total <= area.height || fontSize <= 24 * unit) {
			let top = area.y;
			return wrapped.map((lines, index) => {
				const text = placed('bullet', lines, fontSize, area.x, top);
				top += (heights[index] ?? 0) + gap;
				return text;
			});
		}
	}
}

function placed(
	role: PlacedText['role'],
	lines: string[],
	fontSize: number,
	x: number,
	y: number,
): PlacedText {
	return { role, text: lines.join('\n'), fontSize, x, y, centerIn: null };
}
