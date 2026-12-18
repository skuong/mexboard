import { cn } from '@/lib/utils';
import { Stage } from '../../player/components/stage';
import type { PreparedShow } from '../../player/lib/prepare-show';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { presentationActions } from '../lib/presentation-actions';

/** Every slide small, in order. Pressing one jumps to it. */
export function SlideStrip({ show }: { show: PreparedShow }) {
	const currentIndex = usePresentationSessionStore((state) => state.shared.position.slideIndex);

	return (
		<ol className="flex gap-2 overflow-x-auto pb-1">
			{show.slides.map((slide, slideIndex) => (
				<li key={slide.frameId} className="shrink-0">
					<button
						type="button"
						onClick={() => presentationActions.goToSlide(slideIndex)}
						className={cn(
							'flex flex-col gap-1 rounded-lg p-1 text-left text-xs text-muted-foreground',
							slideIndex === currentIndex ? 'bg-muted text-foreground' : 'hover:bg-muted/60',
						)}
					>
						<Stage
							show={show}
							position={{ slideIndex, clickIndex: slide.clicks.length - 1 }}
							animated={false}
							slideOnly
							className="pointer-events-none aspect-video w-28 rounded-md"
						/>
						<span className="w-28 truncate">
							{slideIndex + 1}. {slide.name}
						</span>
					</button>
				</li>
			))}
		</ol>
	);
}
