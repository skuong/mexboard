import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { goToSlide } from '@/features/presentation/editor/lib/go-to-slide';
import { PRESENTATION_SIDEBAR_NAME } from '@/features/presentation/editor/lib/sidebar-name';
import {
	startPresentation,
	startRehearsal,
} from '@/features/presentation/editor/lib/start-presentation';
import { startPreview } from '@/features/presentation/editor/preview/preview-control';
import { addSlideAndGoToIt } from '@/features/presentation/editor/slide-deck/new-slide';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import type { DrawingCommandId } from '../commands';

const editor = () => usePresentationEditorStore.getState();
const currentSlide = () => {
	const { slides, currentSlideId } = editor();
	return slides.find((slide) => slide.frameId === currentSlideId) ?? null;
};
const hasSlidesToPresent = () => editor().slides.some((slide) => !slide.settings.hidden);

function goToNeighbor(api: ExcalidrawImperativeAPI, step: 1 | -1) {
	const { slides, currentSlideId } = editor();
	const current = slides.findIndex((slide) => slide.frameId === currentSlideId);
	const next = slides[Math.min(Math.max(current + step, 0), slides.length - 1)];
	if (next) goToSlide(api, next.frameId);
}

function presentFromCurrentSlide(api: ExcalidrawImperativeAPI) {
	const slide = currentSlide();
	return startPresentation(api, slide && !slide.settings.hidden ? slide.frameId : null);
}

type SlideAction = (api: ExcalidrawImperativeAPI) => void;

/** What the slide keys do, with the same functions as the buttons. */
export const SLIDE_ACTIONS = {
	previousSlide: (api) => goToNeighbor(api, -1),
	nextSlide: (api) => goToNeighbor(api, 1),
	fitSlide: (api) => {
		const slide = currentSlide() ?? editor().slides[0];
		if (slide) goToSlide(api, slide.frameId);
	},
	newSlide: () => addSlideAndGoToIt(),
	allSlides: () => editor().setSlideGridOpen(!editor().slideGridOpen),
	animatePanel: (api) => void api.toggleSidebar({ name: PRESENTATION_SIDEBAR_NAME }),
	previewSlide: (api) => {
		const slide = currentSlide();
		if (slide && !slide.settings.hidden) void startPreview(api, slide.frameId);
	},
	present: (api) => {
		if (hasSlidesToPresent()) void startPresentation(api);
	},
	presentHere: (api) => {
		if (hasSlidesToPresent()) void presentFromCurrentSlide(api);
	},
	rehearse: (api) => {
		if (hasSlidesToPresent()) void startRehearsal(api);
	},
} as const satisfies Partial<Record<DrawingCommandId, SlideAction>>;
