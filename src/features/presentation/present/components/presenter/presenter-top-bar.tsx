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
			</div>
			<PresenterClock slideShare={(position.slideIndex + 1) / Math.max(show.slides.length, 1)} />
			<div className="flex justify-end">
				<PresenterTools onShowAllSlides={onShowAllSlides} />
			</div>
		</header>
	);
}
