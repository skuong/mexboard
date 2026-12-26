import { Sidebar } from '@excalidraw/excalidraw';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { PRESENTATION_SIDEBAR_NAME } from '../lib/sidebar-name';
import { SlideAnimations } from './slide-animations';
import { SlideNotes } from './slide-notes';

export function PresentationSidebar() {
	const slide = useCurrentSlide();

	return (
		<Sidebar name={PRESENTATION_SIDEBAR_NAME} docked>
			<Sidebar.Header>
				<span className="text-sm font-semibold">Presentation</span>
			</Sidebar.Header>
			{slide ? (
				<div className="flex min-h-0 flex-1 flex-col text-foreground">
					<SlideAnimations slide={slide} />
					<SlideNotes key={slide.frameId} slide={slide} />
				</div>
			) : (
				<p className="px-5 py-6 text-center text-sm text-muted-foreground">
					Add a slide first, then animate its shapes and write what you want to say on it.
				</p>
			)}
		</Sidebar>
	);
}
