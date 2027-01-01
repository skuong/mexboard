import { restoreElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type {
	AppliedOutline,
	AppliedSlide,
	ApplyOutlineParams_Serialize,
	OutlineSlide_Serialize,
	SlideChange,
} from '@/bindings';
import { buildDeck } from '@/features/presentation/model/deck';
import { findDesignProblems } from '../design-check/find-design-problems';
import { checkRevision, drawingRevision } from '../drawing-revision';
import { loadSlideIcons } from '../icons/load-slide-icons';
import { DrawingJobFailure } from '../job-failure';
import type { DrawingScene } from '../scene/drawing-scene';
import { applySlide, isUnchanged } from './apply-slide';
import { outlineFingerprint } from './outline-fingerprint';
import { findOutlineFrame } from './outline-frame';
import { iconNamesOn } from './outline-icons';
import { deckTheme } from './theme/deck-theme';
import { iconInk, newDrawingLook } from './theme/theme-colors';

export async function applyOutline(
	scene: DrawingScene,
	params: ApplyOutlineParams_Serialize,
): Promise<AppliedOutline> {
	checkRevision(scene.elements, params.ifRevision);
	checkKeys(params.outline.slides);
	const theme = deckTheme(scene.elements, params.outline.theme);
	const iconColor = params.outline.iconColor ?? null;
	const outlines = params.outline.slides.map((slide) => ({
		slide,
		theme,
		fingerprint: outlineFingerprint(slide, { theme, iconColor }),
	}));
	const changedOutlines = outlines.filter((outline) => !isUnchanged(scene.elements, outline));
	const iconNames = changedOutlines.flatMap(({ slide }) => iconNamesOn(slide));
	const icons = await loadSlideIcons(iconNames, iconInk(theme, iconColor));

	let elements = [...scene.elements];
	const files: BinaryFiles = {};
	const changes = new Map<string, SlideChange>();
	for (const outline of outlines) {
		const outcome = await applySlide(elements, outline, icons);
		elements = outcome.elements;
		Object.assign(files, outcome.files);
		changes.set(outline.slide.key, outcome.change);
	}

	const changed = !scene.exists || [...changes.values()].some((change) => change !== 'unchanged');
	const finalElements = changed
		? restoreElements(elements, null, { repairBindings: true })
		: elements;
	const saved = changed
		? await scene.write(finalElements, files, newDrawingLook(theme))
		: scene.currentSaveState;
	return {
		drawing: scene.fileName,
		revision: drawingRevision(finalElements),
		createdDrawing: !scene.exists,
		slides: numberSlides(finalElements, changes),
		saved,
		designProblems: findDesignProblems(finalElements, params.outline.slides),
	};
}

function checkKeys(slides: readonly OutlineSlide_Serialize[]) {
	const seen = new Set<string>();
	for (const { key } of slides) {
		if (!key.trim())
			throw new DrawingJobFailure('invalidRequest', 'Every outline slide needs a key.');
		if (seen.has(key)) {
			throw new DrawingJobFailure('invalidRequest', `Two outline slides share the key "${key}".`);
		}
		seen.add(key);
	}
}

function numberSlides(
	elements: readonly ExcalidrawElement[],
	changes: Map<string, SlideChange>,
): AppliedSlide[] {
	const deck = buildDeck(elements);
	return [...changes].map(([key, change]) => {
		const index = deck.findIndex((slide) => slide.frameId === findOutlineFrame(elements, key)?.id);
		return { key, change, number: index + 1 };
	});
}
