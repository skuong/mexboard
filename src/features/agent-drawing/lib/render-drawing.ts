import { exportToBlob, getNonDeletedElements } from '@excalidraw/excalidraw';
import type { RenderDrawingParams_Serialize, RenderedDrawing } from '@/bindings';
import { blobToBase64 } from '@/features/drawing-files/lib/blob-to-base64';
import { buildDeck, isFrameElement } from '@/features/presentation/model/deck';
import { findSlide } from './find-slide';
import { DrawingJobFailure } from './job-failure';
import type { DrawingScene } from './scene/drawing-scene';

const DEFAULT_SIZE = 1200;

/** A PNG of one slide, cut to its frame, or of the whole drawing, in the light theme. */
export async function renderDrawing(
	scene: DrawingScene,
	{ slide, maxSize }: RenderDrawingParams_Serialize,
): Promise<RenderedDrawing> {
	const elements = getNonDeletedElements(scene.elements);
	if (elements.length === 0) throw new DrawingJobFailure('invalidRequest', 'The drawing is empty.');
	const frameId = slide
		? findSlide(buildDeck(scene.elements), scene.elements, slide).frameId
		: null;
	const frame = frameId ? elements.find((element) => element.id === frameId) : undefined;
	const exportingFrame = frame && isFrameElement(frame) ? frame : null;

	const blob = await exportToBlob({
		elements,
		appState: { ...scene.appState, exportBackground: true, exportWithDarkMode: false },
		files: scene.files,
		exportingFrame,
		// A slide's picture is exactly its frame.
		exportPadding: exportingFrame ? 0 : 10,
		mimeType: 'image/png',
		maxWidthOrHeight: Math.min(Math.max(maxSize ?? DEFAULT_SIZE, 200), 2400),
	});
	const { width, height } = await imageSize(blob);
	return { pngBase64: await blobToBase64(blob), width, height };
}

async function imageSize(blob: Blob) {
	const bitmap = await createImageBitmap(blob);
	const size = { width: bitmap.width, height: bitmap.height };
	bitmap.close();
	return size;
}
