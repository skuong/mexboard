import { Moon, Pointer, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { PreparedShow } from '../../player/lib/prepare-show';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { presentationActions } from '../lib/presentation-actions';
import { PresenterTimer } from './presenter-timer';

/** Where the presentation is, the timer, and the laser, blackout and end buttons. */
export function PresenterToolbar({ show }: { show: PreparedShow }) {
	const { position, blackout, laserOn } = usePresentationSessionStore((state) => state.shared);
	const slide = show.slides[position.slideIndex];
	const clickCount = (slide?.clicks.length ?? 1) - 1;

	return (
		<header className="flex items-center justify-between gap-4">
			<div className="flex items-baseline gap-3">
				<span className="text-lg font-semibold">
					Slide {position.slideIndex + 1} of {show.slides.length}
				</span>
				{clickCount > 0 && (
					<span className="text-sm text-muted-foreground">
						Click {position.clickIndex} of {clickCount}
					</span>
				)}
			</div>
			<PresenterTimer />
			<div className="flex items-center gap-2">
				<Button
					variant="outline"
					size="sm"
					onClick={presentationActions.toggleLaser}
					className={cn(laserOn && 'bg-muted')}
					aria-pressed={laserOn}
				>
					<Pointer data-icon="inline-start" />
					Laser
				</Button>
				<Button
					variant="outline"
					size="sm"
					onClick={presentationActions.toggleBlackout}
					className={cn(blackout && 'bg-muted')}
					aria-pressed={blackout}
				>
					<Moon data-icon="inline-start" />
					Black screen
				</Button>
				<Button size="sm" onClick={() => void presentationActions.end()}>
					<X data-icon="inline-start" />
					End
				</Button>
			</div>
		</header>
	);
}
