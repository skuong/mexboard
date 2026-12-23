import { ArrowRightLeft, Blend, type LucideIcon, MoveRight, Scissors, ZoomIn } from 'lucide-react';
import type { SlideTransition } from '../../model/slide-settings';
import { TRANSITION_LABELS } from '../lib/option-labels';

const GLYPHS: Record<SlideTransition, LucideIcon> = {
	cut: Scissors,
	fade: Blend,
	fly: MoveRight,
	zoom: ZoomIn,
	morph: ArrowRightLeft,
};

/** A small icon, and the word, for how a slide arrives. */
export function TransitionGlyph({
	transition,
	withLabel = true,
}: {
	transition: SlideTransition;
	withLabel?: boolean;
}) {
	const Icon = GLYPHS[transition];
	return (
		<span className="inline-flex items-center gap-1" title={TRANSITION_LABELS[transition]}>
			<Icon className="size-3" strokeWidth={2.2} />
			{withLabel && TRANSITION_LABELS[transition]}
		</span>
	);
}

/** One dot for each click the slide waits for. */
export function ClickDots({ count }: { count: number }) {
	if (count <= 0) return null;
	return (
		<span
			className="inline-flex items-center gap-0.5"
			role="img"
			aria-label={count === 1 ? '1 click' : `${count} clicks`}
		>
			{Array.from({ length: Math.min(count, 8) }, (_, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: the dots are identical and never reorder.
				<i key={index} className="size-1 rounded-full bg-current opacity-60" />
			))}
		</span>
	);
}
