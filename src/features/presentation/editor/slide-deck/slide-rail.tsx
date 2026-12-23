import { DragDropProvider } from '@dnd-kit/react';
import { LayoutGrid, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { addSlideAndGoToIt } from './new-slide';
import { saveDroppedSlideOrder } from './save-dropped-slide-order';
import { SLIDE_DRAG_SENSORS } from './slide-drag-sensors';
import { presentedNumbers } from './slide-numbers';
import { SlideRailItem } from './slide-rail-item';

export const SLIDE_RAIL_WIDTH = 216;

/** The deck down the left, in the order it plays, which can differ from where frames sit. */
export function SlideRail({ readOnly }: { readOnly: boolean }) {
	const slides = usePresentationEditorStore((state) => state.slides);
	const openGrid = usePresentationEditorStore((state) => state.setSlideGridOpen);
	const currentSlide = useCurrentSlide();
	const numbers = presentedNumbers(slides);

	return (
		<aside
			aria-label="Slides"
			className="flex h-full shrink-0 flex-col border-r bg-background text-foreground"
			style={{ width: SLIDE_RAIL_WIDTH }}
		>
			<header className="flex h-12 items-center justify-between px-3">
				<span className="text-sm font-semibold">
					Slides <span className="font-normal text-muted-foreground">{slides.length}</span>
				</span>
				<Button
					variant="ghost"
					size="icon-sm"
					title="See all slides"
					aria-label="See all slides"
					onClick={() => openGrid(true)}
				>
					<LayoutGrid />
				</Button>
			</header>
			<DragDropProvider sensors={SLIDE_DRAG_SENSORS} onDragEnd={saveDroppedSlideOrder}>
				<ol className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
					{slides.map((slide, index) => (
						<SlideRailItem
							key={slide.frameId}
							slide={slide}
							index={index}
							number={numbers.get(slide.frameId) ?? null}
							isCurrent={slide.frameId === currentSlide?.frameId}
							canReorder={!readOnly}
						/>
					))}
				</ol>
			</DragDropProvider>
			{!readOnly && (
				<div className="border-t p-2">
					<Button
						variant="ghost"
						size="sm"
						className="w-full justify-start"
						onClick={addSlideAndGoToIt}
					>
						<Plus data-icon="inline-start" />
						New slide
					</Button>
				</div>
			)}
		</aside>
	);
}
