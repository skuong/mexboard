import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { nextPosition } from '../../model/deck-position';
import { Stage } from '../../player/components/stage';
import type { PreparedShow } from '../../player/lib/prepare-show';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { presentationActions } from '../lib/presentation-actions';
import { PresenterNotes } from './presenter-notes';
import { PresenterToolbar } from './presenter-toolbar';
import { SlideStrip } from './slide-strip';

/** What only the presenter sees: the slide, what comes next, notes and the time. */
export function PresenterView({ show }: { show: PreparedShow }) {
	const position = usePresentationSessionStore((state) => state.shared.position);
	const slide = show.slides[position.slideIndex];
	const upNext = nextPosition(show.slides, position);
	const isLast =
		upNext.slideIndex === position.slideIndex && upNext.clickIndex === position.clickIndex;

	return (
		<div className="flex h-screen flex-col gap-4 bg-background p-5 text-foreground">
			<PresenterToolbar show={show} />
			<main className="grid min-h-0 flex-1 grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4">
				<Stage show={show} position={position} pointsLaser className="rounded-2xl" />
				<div className="flex min-h-0 flex-col gap-4">
					<section className="flex flex-col gap-2">
						<h2 className="text-xs font-medium text-muted-foreground uppercase">
							{upNext.slideIndex === position.slideIndex ? 'Next click' : 'Next slide'}
						</h2>
						{isLast ? (
							<p className="flex aspect-video items-center justify-center rounded-xl border border-border text-sm text-muted-foreground">
								End of the presentation
							</p>
						) : (
							<Stage
								show={show}
								position={upNext}
								animated={false}
								slideOnly
								className="aspect-video rounded-xl"
							/>
						)}
					</section>
					{slide && <PresenterNotes slide={slide} />}
				</div>
			</main>
			<footer className="flex items-center gap-3">
				<Button
					variant="outline"
					size="icon"
					aria-label="Previous"
					onClick={presentationActions.previous}
				>
					<ChevronLeft />
				</Button>
				<Button size="icon" aria-label="Next" onClick={presentationActions.next}>
					<ChevronRight />
				</Button>
				<div className="min-w-0 flex-1">
					<SlideStrip show={show} />
				</div>
			</footer>
		</div>
	);
}
