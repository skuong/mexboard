import { getCommonBounds } from '@excalidraw/excalidraw';
import { createPortal } from 'react-dom';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { useSlidePreviewStore } from '../preview/slide-preview-store';

/**
 * Numbers over the current slide's animated shapes, showing their build order,
 * while the Animate tab is open and no preview plays.
 */
export function BuildBadges() {
	const slide = useCurrentSlide();
	const elements = usePresentationEditorStore((state) => state.elements);
	const viewport = usePresentationEditorStore((state) => state.viewport);
	const visible = usePresentationEditorStore(
		(state) => state.sidebarOpen && state.activeTab === 'animate',
	);
	// The preview plays over the slide, so the numbers step aside meanwhile.
	const previewing = useSlidePreviewStore((state) => state.preview !== null);
	if (!visible || !slide || previewing) return null;

	const byId = new Map(elements.map((element) => [element.id, element]));
	const steps = slide.clicks.flatMap((click) => click.steps);

	return createPortal(
		<div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden>
			{steps.map(({ step, elementIds }, index) => {
				const stepElements = elementIds.flatMap((id) => byId.get(id) ?? []);
				if (stepElements.length === 0) return null;
				const [minX, minY] = getCommonBounds(stepElements);
				const left = (minX + viewport.scrollX) * viewport.zoom + viewport.offsetLeft;
				const top = (minY + viewport.scrollY) * viewport.zoom + viewport.offsetTop;
				return (
					<span
						key={step.id}
						className="absolute flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold text-background shadow-sm tabular-nums"
						style={{ left, top }}
					>
						{index + 1}
					</span>
				);
			})}
		</div>,
		document.body,
	);
}
