import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { type RefObject, useEffect, useState } from 'react';
import type { DeckSlide } from '../../model/deck';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { drawSlideThumbnail } from '../lib/draw-slide-thumbnail';
import { isMidGesture } from '../lib/scene-sync-pace';

const FIRST_DRAW_DELAY_MS = 300;

/** Drawing a full slide takes long enough to hold up the pen, so it waits for a rest. */
const REDRAW_DELAY_MS = 1000;

/** The slide as an image address, as sharp as the image it's for, redrawn once drawing rests. */
export function useSlideThumbnail(
	slide: DeckSlide,
	imageRef: RefObject<HTMLImageElement | null>,
): string | undefined {
	const slideVersion = usePresentationEditorStore((state) => versionOfSlide(state.elements, slide));
	const files = usePresentationEditorStore((state) => state.files);
	const viewBackgroundColor = usePresentationEditorStore((state) => state.viewBackgroundColor);
	const theme = usePresentationEditorStore((state) => state.theme);
	const [thumbnail, setThumbnail] = useState<string>();

	// biome-ignore lint/correctness/useExhaustiveDependencies: slideVersion stands for the slide's elements.
	useEffect(() => {
		let cancelled = false;
		let timer: number | undefined;

		const draw = async () => {
			const { api, elements } = usePresentationEditorStore.getState();
			if (!imageRef.current) return;
			if (api && isMidGesture(api.getAppState())) {
				timer = window.setTimeout(draw, REDRAW_DELAY_MS);
				return;
			}
			const width = Math.max(1, Math.round(imageRef.current.clientWidth * devicePixelRatio));
			const scene = { elements, files, viewBackgroundColor, theme };
			const drawn = await drawSlideThumbnail(scene, slide.frameId, width);
			if (drawn && !cancelled) setThumbnail(drawn.toDataURL());
		};

		timer = window.setTimeout(draw, thumbnail ? REDRAW_DELAY_MS : FIRST_DRAW_DELAY_MS);
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
		};
	}, [slideVersion, files, viewBackgroundColor, theme]);

	return thumbnail;
}

/**
 * A short text that changes whenever the slide's frame or anything in it
 * changes. It's a string, so the thumbnail draws again only when it differs,
 * not on every change to the scene.
 */
function versionOfSlide(elements: readonly ExcalidrawElement[], slide: DeckSlide): string {
	const ids = new Set([slide.frameId, ...slide.elementIds]);
	return elements
		.filter((element) => ids.has(element.id))
		.map((element) => `${element.id}:${element.version}`)
		.join(',');
}
