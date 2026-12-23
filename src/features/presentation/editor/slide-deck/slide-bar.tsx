import { MousePointerClick, NotebookPen, Play } from 'lucide-react';
import type { ReactNode } from 'react';
import type { DeckSlide } from '../../model/deck';
import {
	type EditorViewport,
	usePresentationEditorStore,
} from '../../stores/presentation-editor-store';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { startPreview } from '../preview/preview-control';
import { useSlidePreviewStore } from '../preview/slide-preview-store';
import { openPresentationPanel } from './open-presentation-panel';
import { clickCount } from './slide-numbers';
import { TransitionPicker } from './transition-picker';

/** Space under the frame, and room kept for the zoom and undo buttons at the bottom. */
const GAP_BELOW_FRAME = 14;
const BOTTOM_CONTROLS = 72;
/** Half the bar's width, so it stays inside the canvas near its edges. */
const HALF_BAR_WIDTH = 190;

/** Under the current slide: the things changed most often, where the eyes already are. */
export function SlideBar() {
	const api = usePresentationEditorStore((state) => state.api);
	const viewport = usePresentationEditorStore((state) => state.viewport);
	const gridOpen = usePresentationEditorStore((state) => state.slideGridOpen);
	const previewing = useSlidePreviewStore((state) => state.preview !== null);
	const slide = useCurrentSlide();
	const position = slide ? barPosition(slide, viewport) : null;
	if (!api || !slide || !position || gridOpen || previewing) return null;
	const clicks = clickCount(slide);

	return (
		<div
			className="pointer-events-auto absolute z-[4] flex -translate-x-1/2 items-center gap-0.5 whitespace-nowrap rounded-xl border bg-popover p-1 text-popover-foreground shadow-md"
			style={position}
		>
			<TransitionPicker slide={slide} />
			<Separator />
			<BarButton onClick={() => openPresentationPanel('animate', slide.frameId)}>
				<MousePointerClick className="size-3.5" />
				{clicks === 0 ? 'No clicks' : clicks === 1 ? '1 click' : `${clicks} clicks`}
			</BarButton>
			<Separator />
			<BarButton onClick={() => openPresentationPanel('notes', slide.frameId)}>
				<NotebookPen className="size-3.5" />
				Notes
			</BarButton>
			<Separator />
			<BarButton
				disabled={slide.settings.hidden}
				title={
					slide.settings.hidden
						? "Skipped slides don't play"
						: 'Play this slide here, as the room sees it'
				}
				onClick={() => void startPreview(api, slide.frameId)}
			>
				<Play className="size-3.5 fill-current" />
				Preview
			</BarButton>
		</div>
	);
}

/** Where the bar goes in the canvas: centered under the frame, or null when the frame is out of view. */
function barPosition(
	{ rect }: DeckSlide,
	{ scrollX, scrollY, zoom, width, height }: EditorViewport,
) {
	const left = (rect.x + rect.width / 2 + scrollX) * zoom;
	const frameTop = (rect.y + scrollY) * zoom;
	const frameBottom = (rect.y + rect.height + scrollY) * zoom;
	if (left < 0 || left > width || frameBottom < 0 || frameTop > height) return null;
	return {
		left: Math.min(Math.max(left, HALF_BAR_WIDTH), width - HALF_BAR_WIDTH),
		top: Math.min(frameBottom + GAP_BELOW_FRAME, height - BOTTOM_CONTROLS),
	};
}

type BarButtonProps = {
	onClick: () => void;
	disabled?: boolean;
	title?: string;
	children: ReactNode;
};

function BarButton({ onClick, disabled, title, children }: BarButtonProps) {
	return (
		<button
			type="button"
			onClick={onClick}
			disabled={disabled}
			title={title}
			className="flex h-8 items-center gap-1.5 rounded-md px-2 text-xs hover:bg-muted disabled:opacity-50"
		>
			{children}
		</button>
	);
}

const Separator = () => <span aria-hidden className="mx-0.5 h-4 w-px bg-current opacity-15" />;
