import { exportToCanvas } from '@excalidraw/excalidraw';
import { filesForDarkTheme } from '@/features/drawing-image-colors/lib/files-for-dark-theme';
import type { EditorScene } from '../../stores/presentation-editor-store';

/**
 * Always drawn in light colors: in the dark theme a CSS filter darkens the
 * thumbnail, and the images are prepared for that filter.
 */
export async function drawSlideThumbnail(
	{ elements, files, viewBackgroundColor, theme }: EditorScene,
	frameId: string,
	width: number,
): Promise<HTMLCanvasElement | null> {
	const frame = elements.find((element) => element.id === frameId);
	if (frame?.type !== 'frame') return null;
	const slideElements = elements.filter(
		(element) => element === frame || element.frameId === frameId,
	);
	return exportToCanvas({
		elements: slideElements,
		files: theme === 'dark' ? await filesForDarkTheme(slideElements, files) : files,
		exportingFrame: frame,
		appState: { exportBackground: true, viewBackgroundColor, exportWithDarkMode: false },
		getDimensions: (slideWidth: number, slideHeight: number) => {
			const scale = width / slideWidth;
			return { width, height: Math.round(slideHeight * scale), scale };
		},
	});
}
