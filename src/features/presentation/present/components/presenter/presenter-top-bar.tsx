import type { PreparedShow } from '../../../player/lib/prepare-show';
import { usePresentationSessionStore } from '../../../stores/presentation-session-store';
import { useReadyLight } from '../../hooks/use-ready-light';
import { PresenterClock } from './presenter-clock';
import { PresenterTools } from './presenter-tools';
import { ReadyLight } from './ready-light';

type PresenterTopBarProps = { show: PreparedShow; onShowAllSlides: () => void };

/** Where the talk is, whether the next click is ready, the time, and the tools. */
export function PresenterTopBar({ show, onShowAllSlides }: PresenterTopBarProps) {
	const { position, ended } = usePresentationSessionStore((state) => state.shared);
	const ready = useReadyLight(show.slides);
	const rehearsing = usePresentationSessionStore((state) => state.snapshot?.rehearsing === true);
	const clickCount = (show.slides[position.slideIndex]?.clicks.length ?? 1) - 1;

	return (
		<header className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
			<div className="flex items-center gap-3">
				<span className="text-lg font-semibold">
					{ended ? (
						'After the last slide'
					) : (
						<>
							Slide {position.slideIndex + 1}
							<span className="font-normal text-muted-foreground"> of {show.slides.length}</span>
						</>
					)}
				</span>
				{clickCount > 0 && !ended && (
					<span
						className="flex gap-1"
						role="img"
						aria-label={`Click ${position.clickIndex} of ${clickCount}`}
					>
						{Array.from({ length: clickCount }, (_, offset) => offset + 1).map((click) => (
							<i
								key={click}
								className={
									click <= position.clickIndex
										? 'size-1.5 rounded-full bg-foreground'
										: 'size-1.5 rounded-full bg-muted-foreground/30'
								}
							/>
						))}
					</span>
				)}
				{!ended && <ReadyLight ready={ready} />}
				{rehearsing && (
					<span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-600 dark:text-amber-400">
						Rehearsing · each slide's time is kept
					</span>
				)}
			</div>
			<PresenterClock slideShare={(position.slideIndex + 1) / Math.max(show.slides.length, 1)} />
			<div className="flex justify-end">
				<PresenterTools onShowAllSlides={onShowAllSlides} />
			</div>
		</header>
	);
}
