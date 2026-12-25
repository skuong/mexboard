import { useHotkey } from '@tanstack/react-hotkeys';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { revealTransition } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';
import { Stage } from '../../../player/components/stage';
import type { PreparedShow } from '../../../player/lib/prepare-show';
import { usePresentationSessionStore } from '../../../stores/presentation-session-store';
import { presentationActions } from '../../lib/presentation-actions';
import { usePresenterToolStore } from '../../stores/presenter-tool-store';

/** Every slide at once, for the presenter to jump to any of them. The room keeps its slide until one is picked. */
export function SlideOverview({ show }: { show: PreparedShow }) {
	const setOverviewOpen = usePresenterToolStore((state) => state.setOverviewOpen);
	const close = () => setOverviewOpen(false);
	const currentIndex = usePresentationSessionStore((state) => state.shared.position.slideIndex);

	// Taken before the presentation's own Escape, which would end the show.
	useHotkey('Escape', close, { capture: true });

	return (
		<motion.div
			role="dialog"
			aria-label="All slides"
			className="absolute inset-0 z-20 flex flex-col gap-4 bg-background/95 p-5 backdrop-blur-sm"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={revealTransition}
		>
			<header className="flex items-center justify-between">
				<h2 className="text-lg font-semibold">All slides</h2>
				<Button variant="outline" size="sm" onClick={close}>
					<X data-icon="inline-start" />
					Close
				</Button>
			</header>
			<ol className="grid min-h-0 flex-1 auto-rows-min grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-3 overflow-y-auto">
				{show.slides.map((slide, slideIndex) => (
					<li key={slide.frameId}>
						<button
							type="button"
							onClick={() => {
								presentationActions.goToSlide(slideIndex);
								close();
							}}
							className={cn(
								'flex w-full flex-col gap-1.5 rounded-xl p-1.5 text-left text-sm hover:bg-muted',
								slideIndex === currentIndex && 'ring-2 ring-primary',
							)}
						>
							<Stage
								show={show}
								position={{ slideIndex, clickIndex: slide.clicks.length - 1 }}
								animated={false}
								slideOnly
								className="pointer-events-none aspect-video w-full rounded-lg"
							/>
							<span className="truncate">
								<b className="tabular-nums">{slideIndex + 1}</b> {slide.name}
							</span>
						</button>
					</li>
				))}
			</ol>
		</motion.div>
	);
}
