import { MOST_DIAGRAM_SHAPES } from '../design-limits';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';

export function iconAndDiagramProblems({ outline, diagramShapeCount }: DrawnSlide): SlideProblem[] {
	const { bullets = [], cards = [] } = outline;
	const problems: SlideProblem[] = [];
	const bulletsHaveIcons = bullets.map((bullet) => typeof bullet !== 'string');
	const cardsHaveIcons = cards.map(({ icon }) => Boolean(icon));
	if (isMixed(bulletsHaveIcons) || isMixed(cardsHaveIcons)) {
		problems.push({
			rule: 'mixedIcons',
			advice: 'Only some of the points have an icon. Give every one an icon, or none.',
		});
	}
	if (diagramShapeCount > MOST_DIAGRAM_SHAPES) {
		problems.push({
			rule: 'largeDiagram',
			advice: `The diagram has ${diagramShapeCount} shapes. Keep ${MOST_DIAGRAM_SHAPES} at most: show an overview, then its parts on slides of their own.`,
		});
	}
	return problems;
}

const isMixed = (haveIcons: readonly boolean[]) =>
	haveIcons.includes(true) && haveIcons.includes(false);
