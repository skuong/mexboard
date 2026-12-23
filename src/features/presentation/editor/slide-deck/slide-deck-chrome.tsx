import { AnimatePresence } from 'motion/react';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { MorphGhostLayer } from '../morph/morph-ghost-layer';
import { SlidePreviewOverlay } from '../preview/slide-preview-overlay';
import { SlideBar } from './slide-bar';
import { SlideGrid } from './slide-grid';
import { SlideRail } from './slide-rail';

const useReadOnly = () => useSharedDeckViewStore((state) => state.openedDeck !== null);

/** The slide rail beside the canvas, once the drawing has slides or the presentation panel is open. */
export function SlideRailBesideCanvas() {
	const hasSlides = usePresentationEditorStore((state) => state.slides.length > 0);
	const panelOpen = usePresentationEditorStore((state) => state.sidebarOpen);
	const readOnly = useReadOnly();
	return hasSlides || panelOpen ? <SlideRail readOnly={readOnly} /> : null;
}

/** The bar under the current slide, its preview and the grid of all slides, drawn over the canvas. */
export function SlideOverlaysOnCanvas() {
	const gridOpen = usePresentationEditorStore((state) => state.slideGridOpen);
	const readOnly = useReadOnly();
	return (
		<>
			<div className="pointer-events-none absolute inset-0 overflow-hidden">
				{!readOnly && <MorphGhostLayer />}
				{!readOnly && <SlideBar />}
				<SlidePreviewOverlay />
			</div>
			<AnimatePresence>{gridOpen && <SlideGrid readOnly={readOnly} />}</AnimatePresence>
		</>
	);
}
