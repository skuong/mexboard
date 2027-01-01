export type SpreadItem = { wishedTop: number; height: number };
type Space = { gap: number; from: number; to: number };

export function spreadOut(items: readonly SpreadItem[], { gap, from, to }: Space): number[] {
	let highestAllowed = from;
	const pushedDown = items.map(({ wishedTop, height }) => {
		const top = Math.max(wishedTop, highestAllowed);
		highestAllowed = top + height + gap;
		return { top, height };
	});
	let lowestBottomAllowed = to;
	const pushedUp = [...pushedDown].reverse().map(({ top, height }) => {
		const allowedTop = Math.min(top, lowestBottomAllowed - height);
		lowestBottomAllowed = allowedTop - gap;
		return allowedTop;
	});
	return pushedUp.reverse();
}
