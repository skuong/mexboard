import { exportToCanvas } from '@excalidraw/excalidraw';
import type { EditorScene } from '../../stores/presentation-editor-store';

/** Draws one slide `width` pixels wide in its light colors, or returns null when the slide is gone. */
export async function drawSlideThumbnail(
	{ elements, files, viewBackgroundColor }: Omit<EditorScene, 'theme'>,
	frameId: string,
	width: number,
): Promise<HTMLCanvasElement | null> {
	const frame = elements.find((element) => element.id === frameId);
	if (frame?.type !== 'frame') return null;
	return exportToCanvas({
		elements: elements.filter((element) => element === frame || element.frameId === frameId),
		files,
		exportingFrame: frame,
		appState: { exportBackground: true, viewBackgroundColor, exportWithDarkMode: false },
		getDimensions: (slideWidth: number, slideHeight: number) => {
			const scale = width / slideWidth;
			return { width, height: Math.round(slideHeight * scale), scale };
		},
	});
}
