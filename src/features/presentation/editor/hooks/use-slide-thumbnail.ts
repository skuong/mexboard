import { exportToSvg } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { useEffect, useState } from 'react';
import type { DeckSlide } from '../../model/deck';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';

const REDRAW_DELAY_MS = 300;

/** A small picture of the slide as markup, redrawn shortly after the slide changes. */
export function useSlideThumbnail(slide: DeckSlide): string | null {
	const slideVersion = usePresentationEditorStore((state) => versionOfSlide(state.elements, slide));
	const files = usePresentationEditorStore((state) => state.files);
	const theme = usePresentationEditorStore((state) => state.theme);
	const background = usePresentationEditorStore((state) => state.viewBackgroundColor);
	const [markup, setMarkup] = useState<string | null>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: slideVersion stands for the slide's elements.
	useEffect(() => {
		let cancelled = false;
		const timer = window.setTimeout(async () => {
			const { elements } = usePresentationEditorStore.getState();
			const frame = elements.find((element) => element.id === slide.frameId);
			if (frame?.type !== 'frame') return;
			// Only this slide's elements: each frame in the export adds a clip path
			// named by its id, and the same ids in other thumbnails would clash.
			const svg = await exportToSvg({
				elements: elements.filter(
					(element) => element.id === frame.id || element.frameId === frame.id,
				),
				files,
				exportingFrame: frame,
				exportPadding: 0,
				skipInliningFonts: true,
				appState: {
					exportBackground: true,
					viewBackgroundColor: background,
					exportWithDarkMode: theme === 'dark',
				},
			});
			svg.setAttribute('width', '100%');
			svg.setAttribute('height', '100%');
			if (!cancelled) setMarkup(svg.outerHTML);
		}, REDRAW_DELAY_MS);
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
		};
	}, [slideVersion, files, theme, background]);

	return markup;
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
