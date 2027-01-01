import type { OutlineSlide_Serialize, SlideLayout } from '@/bindings';

export function itemsShownByClick(
	{ bullets = [], cards = [], chart, compare, steps = [], picture }: OutlineSlide_Serialize,
	layout: SlideLayout,
): number {
	switch (layout) {
		case 'bullets':
			return bullets.length;
		case 'cards':
			return cards.length;
		case 'chart':
			return chart ? (chart.kind === 'lines' ? chart.series : chart.values).length : 0;
		case 'compare':
			return compare?.sides.length ?? 0;
		case 'steps':
			return steps.length;
		case 'picture':
			return picture?.labels?.length ?? 0;
		default:
			return 0;
	}
}
