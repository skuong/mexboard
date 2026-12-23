import { AnimatePresence } from 'motion/react';
import { lastClickIndex } from '../../model/deck-position';
import { Stage } from '../../player/components/stage';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { stopPreview } from './preview-control';
import { PreviewControls } from './preview-controls';
import { useSlidePreviewStore } from './slide-preview-store';
import { usePreviewAutoplay } from './use-preview-autoplay';
import { usePreviewKeys } from './use-preview-keys';

/** The previewed slide, played exactly over its frame, with its controls below it. */
export function SlidePreviewOverlay() {
	const preview = useSlidePreviewStore((state) => state.preview);
	const slides = usePresentationEditorStore((state) => state.slides);
	const { scrollX, scrollY, zoom, height } = usePresentationEditorStore((state) => state.viewport);
	usePreviewKeys(preview !== null);
	usePreviewAutoplay();

	const frame = slides.find((slide) => slide.frameId === preview?.frameId)?.rect;
	if (!preview || !frame) return null;
	const box = {
		left: (frame.x + scrollX) * zoom,
		top: (frame.y + scrollY) * zoom,
		width: frame.width * zoom,
		height: frame.height * zoom,
	};
	const { show, position } = preview;
	const slideIndex = show?.slides.findIndex((slide) => slide.frameId === preview.frameId) ?? -1;
	const lastClick = show && slideIndex >= 0 ? lastClickIndex(show.slides[slideIndex]) : 0;
	const where = !show
		? 'Getting ready'
		: position.slideIndex !== slideIndex || position.clickIndex === 0
			? 'Slide arrives'
			: `Click ${position.clickIndex} of ${lastClick}`;

	return (
		<>
			{/* Catches clicks and scrolling, so the canvas can't move under the preview. */}
			<div
				className="pointer-events-auto absolute inset-0 z-[5]"
				onPointerDown={stopPreview}
				onWheel={stopPreview}
			/>
			<div
				className="absolute z-[5] overflow-hidden rounded-sm shadow-xl ring-2 ring-primary"
				style={box}
			>
				{show && <Stage show={show} position={position} className="size-full" />}
			</div>
			<AnimatePresence>
				<PreviewControls
					where={where}
					style={{
						left: box.left + box.width / 2,
						top: Math.min(box.top + box.height + 14, height - 72),
					}}
				/>
			</AnimatePresence>
		</>
	);
}
