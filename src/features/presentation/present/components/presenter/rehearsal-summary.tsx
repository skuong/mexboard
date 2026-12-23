import { formatElapsed } from '../../../model/presentation-timer';
import type { RehearsalTimings } from '../../../model/rehearsal-timings';
import type { PreparedShow } from '../../../player/lib/prepare-show';

/** After a rehearsal: how long each slide took, longest marked, to see where the time went. */
export function RehearsalSummary({
	show,
	timings,
}: {
	show: PreparedShow;
	timings: RehearsalTimings;
}) {
	const longest = Math.max(0, ...Object.values(timings));
	return (
		<ol className="mt-2 w-full max-w-md divide-y rounded-lg border text-left text-sm">
			{show.slides.map((slide, slideIndex) => {
				const spent = timings[slideIndex] ?? 0;
				return (
					<li key={slide.frameId} className="flex items-center gap-3 px-3 py-1.5">
						<span className="w-5 text-muted-foreground tabular-nums">{slideIndex + 1}</span>
						<span className="min-w-0 flex-1 truncate">{slide.name}</span>
						<span
							className={
								spent === longest && spent > 0 ? 'font-semibold tabular-nums' : 'tabular-nums'
							}
						>
							{formatElapsed(spent)}
						</span>
					</li>
				);
			})}
		</ol>
	);
}
