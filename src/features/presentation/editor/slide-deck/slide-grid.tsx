import { DragDropProvider } from '@dnd-kit/react';
import { Plus, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { revealTransition } from '@/lib/motion-tokens';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { goToSlide } from '../lib/go-to-slide';
import { addSlideAndGoToIt } from './new-slide';
import { saveDroppedSlideOrder } from './save-dropped-slide-order';
import { SLIDE_DRAG_SENSORS } from './slide-drag-sensors';
import { SlideGridCard } from './slide-grid-card';
import { presentedNumbers } from './slide-numbers';

/** Every slide at once over the canvas, to see the whole story and reorder it. */
export function SlideGrid({ readOnly }: { readOnly: boolean }) {
	const api = usePresentationEditorStore((state) => state.api);
	const slides = usePresentationEditorStore((state) => state.slides);
	const setOpen = usePresentationEditorStore((state) => state.setSlideGridOpen);
	const currentSlide = useCurrentSlide();
	const numbers = presentedNumbers(slides);
	const close = () => setOpen(false);
	const open = (frameId: string) => {
		close();
		if (api) goToSlide(api, frameId);
	};

	useEffect(() => {
		const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
		window.addEventListener('keydown', closeOnEscape);
		return () => window.removeEventListener('keydown', closeOnEscape);
	}, [setOpen]);

	return (
		<motion.div
			role="dialog"
			aria-label="All slides"
			className="absolute inset-0 z-30 flex flex-col bg-background/95 text-foreground backdrop-blur-sm"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={revealTransition}
		>
			<header className="flex items-center gap-4 px-6 py-4">
				<h2 className="text-base font-semibold">All slides</h2>
				<span className="flex-1 text-sm text-muted-foreground">
					{readOnly
						? 'Double-click a slide to open it'
						: 'Drag to reorder · Double-click to open · Esc to go back'}
				</span>
				<Button variant="outline" size="sm" onClick={close}>
					<X data-icon="inline-start" />
					Close
				</Button>
			</header>
			<DragDropProvider sensors={SLIDE_DRAG_SENSORS} onDragEnd={saveDroppedSlideOrder}>
				<ol className="grid min-h-0 flex-1 auto-rows-min grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-3 overflow-y-auto px-6 pb-6">
					{slides.map((slide, index) => (
						<SlideGridCard
							key={slide.frameId}
							slide={slide}
							index={index}
							number={numbers.get(slide.frameId) ?? null}
							isCurrent={slide.frameId === currentSlide?.frameId}
							canReorder={!readOnly}
							onOpen={() => open(slide.frameId)}
						/>
					))}
					{!readOnly && (
						<li className="p-2">
							<button
								type="button"
								onClick={() => {
									close();
									addSlideAndGoToIt();
								}}
								className="flex aspect-video w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-sm text-muted-foreground hover:border-primary/60 hover:text-foreground"
							>
								<Plus className="size-5" />
								New slide
							</button>
						</li>
					)}
				</ol>
			</DragDropProvider>
		</motion.div>
	);
}
