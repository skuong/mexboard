import { MOST_LABELS } from '../design-limits';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';

export function labelProblems({ outline: { picture } }: DrawnSlide): SlideProblem[] {
	const labelCount = picture?.labels?.length ?? 0;
	if (labelCount <= MOST_LABELS) return [];
	return [
		{
			rule: 'crowdedPicture',
			advice: `The picture has ${labelCount} labels. Keep the ${MOST_LABELS} that the title needs, or name the others on a second slide.`,
		},
	];
}
