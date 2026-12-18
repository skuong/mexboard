import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { addSlide } from '../lib/add-slide';
import { SlideRow } from './slide-row';

/** Every frame as a slide, in the order they play. */
export function SlidesTab() {
	const api = usePresentationEditorStore((state) => state.api);
	const slides = usePresentationEditorStore((state) => state.slides);
	const pickSlide = usePresentationEditorStore((state) => state.pickSlide);
	const currentSlide = useCurrentSlide();

	const add = () => {
		if (!api) return;
		pickSlide(addSlide(api, slides));
	};

	return (
		<div className="flex flex-col gap-3">
			{slides.length === 0 ? (
				<p className="px-2 py-6 text-center text-sm text-muted-foreground">
					Each frame on the canvas is a slide. Draw a frame with the frame tool, or add a slide.
				</p>
			) : (
				<ol className="flex flex-col gap-1">
					{slides.map((slide, index) => (
						<SlideRow
							key={slide.frameId}
							slide={slide}
							index={index}
							isCurrent={slide.frameId === currentSlide?.frameId}
						/>
					))}
				</ol>
			)}
			<Button variant="outline" size="sm" onClick={add} disabled={!api}>
				<Plus data-icon="inline-start" />
				Add slide
			</Button>
		</div>
	);
}
