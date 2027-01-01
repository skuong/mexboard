import type { OutlineSlide_Serialize, SlideLayout } from '@/bindings';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';

export function hiddenContentProblems({ outline, layout }: DrawnSlide): SlideProblem[] {
	const hidden = contentIn(outline).filter((content) => content !== layout);
	if (hidden.length === 0) return [];
	return [
		{
			rule: 'hiddenContent',
			advice: `A slide shows one kind of content, so its ${hidden.join(' and ')} can't be seen. Move that to a slide of its own, or to the notes.`,
		},
	];
}

function contentIn(slide: OutlineSlide_Serialize): SlideLayout[] {
	const { bullets = [], cards = [], steps = [], diagram, chart, number, compare } = slide;
	const isGiven: Partial<Record<SlideLayout, boolean>> = {
		bullets: bullets.length > 0,
		cards: cards.length > 0,
		steps: steps.length > 0,
		diagram: Boolean(diagram),
		chart: Boolean(chart),
		number: Boolean(number),
		compare: Boolean(compare),
	};
	return (Object.keys(isGiven) as SlideLayout[]).filter((content) => isGiven[content]);
}
