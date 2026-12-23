import { isSamePosition, nextPosition } from '../../../model/deck-position';
import { Stage } from '../../../player/components/stage';
import type { PreparedShow } from '../../../player/lib/prepare-show';
import { usePresentationSessionStore } from '../../../stores/presentation-session-store';

/** What the next press shows: the next click, the next slide or the end screen. */
export function NextUp({ show }: { show: PreparedShow }) {
	const { position, ended } = usePresentationSessionStore((state) => state.shared);
	const upNext = nextPosition(show.slides, position);
	const atLastClick = isSamePosition(upNext, position);
	const heading =
		ended || atLastClick
			? 'Next'
			: upNext.slideIndex === position.slideIndex
				? 'Next click'
				: 'Next slide';

	return (
		<section className="flex flex-col gap-2">
			<h2 className="text-xs font-medium text-muted-foreground uppercase">{heading}</h2>
			{ended || atLastClick ? (
				<p className="flex aspect-video items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
					{ended ? 'Nothing after this' : 'The end screen'}
				</p>
			) : (
				<Stage
					show={show}
					position={upNext}
					animated={false}
					slideOnly
					framed
					className="aspect-video bg-transparent"
				/>
			)}
		</section>
	);
}
