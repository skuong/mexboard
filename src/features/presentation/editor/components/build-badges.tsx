import { getCommonBounds } from '@excalidraw/excalidraw';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { useSlidePreviewStore } from '../preview/slide-preview-store';

export function BuildBadges() {
	const slide = useCurrentSlide();
	const elements = usePresentationEditorStore((state) => state.elements);
	const viewport = usePresentationEditorStore((state) => state.viewport);
	const visible = usePresentationEditorStore(
		(state) => state.sidebarOpen && state.activeTab === 'animate',
	);
	const previewing = useSlidePreviewStore((state) => state.preview !== null);
	if (!visible || !slide || previewing) return null;

	const byId = new Map(elements.map((element) => [element.id, element]));
	const steps = slide.clicks.flatMap((click) => click.steps);

	return (
		<div className="absolute inset-0 z-[3]" aria-hidden>
			{steps.map(({ step, elementIds }, index) => {
				const stepElements = elementIds.flatMap((id) => byId.get(id) ?? []);
				if (stepElements.length === 0) return null;
				const [minX, minY] = getCommonBounds(stepElements);
				const left = (minX + viewport.scrollX) * viewport.zoom;
				const top = (minY + viewport.scrollY) * viewport.zoom;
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
		</div>
	);
}
