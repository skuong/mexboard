import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Stage } from '../../player/components/stage';
import type { PreparedShow } from '../../player/lib/prepare-show';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { usePresenterKeys } from '../hooks/use-presenter-keys';
import { useRehearsalTimings } from '../hooks/use-rehearsal-timings';
import { presentationActions } from '../lib/presentation-actions';
import { NextUp } from './presenter/next-up';
import { PresenterEnd } from './presenter/presenter-end';
import { PresenterTopBar } from './presenter/presenter-top-bar';
import { SlideOverview } from './presenter/slide-overview';
import { PresenterNotes } from './presenter-notes';
import { SlideStrip } from './slide-strip';

/** What only the presenter sees: the slide, what comes next, notes, the time and the tools. */
export function PresenterView({ show }: { show: PreparedShow }) {
	const { position, ended } = usePresentationSessionStore((state) => state.shared);
	const [overviewOpen, setOverviewOpen] = useState(false);
	const showAllSlides = useCallback(() => setOverviewOpen(true), []);
	const closeOverview = useCallback(() => setOverviewOpen(false), []);
	usePresenterKeys(showAllSlides);
	const rehearsing = usePresentationSessionStore((state) => state.snapshot?.rehearsing === true);
	const rehearsalTimings = useRehearsalTimings(rehearsing);
	const slide = show.slides[position.slideIndex];

	return (
		<div className="relative flex h-screen flex-col gap-4 bg-background p-5 text-foreground">
			<PresenterTopBar show={show} onShowAllSlides={showAllSlides} />
			<main className="grid min-h-0 flex-1 grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4">
				{ended ? (
					<PresenterEnd show={show} rehearsalTimings={rehearsing ? rehearsalTimings : null} />
				) : (
					<Stage
						show={show}
						position={position}
						pointsLaser
						takesPresenterTools
						framed
						className="bg-transparent"
					/>
				)}
				<div className="flex min-h-0 flex-col gap-4">
					<NextUp show={show} />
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
			<AnimatePresence>
				{overviewOpen && <SlideOverview show={show} onClose={closeOverview} />}
			</AnimatePresence>
		</div>
	);
}
