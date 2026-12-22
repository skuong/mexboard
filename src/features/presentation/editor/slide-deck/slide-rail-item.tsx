import { useSortable } from '@dnd-kit/react/sortable';
import { EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DeckSlide } from '../../model/deck';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { SlideThumbnail } from '../components/slide-thumbnail';
import { goToSlide } from '../lib/go-to-slide';
import { SlideActionsMenu } from './slide-actions-menu';
import { clickCount } from './slide-numbers';
import { ClickDots, TransitionGlyph } from './transition-glyph';

type SlideRailItemProps = {
	slide: DeckSlide;
	index: number;
	/** The number it shows when presenting, or null when it is skipped. */
	number: number | null;
	isCurrent: boolean;
	canReorder: boolean;
};

/** One slide in the rail. Drag it to move it in the deck; press it to go to it. */
export function SlideRailItem({ slide, index, number, isCurrent, canReorder }: SlideRailItemProps) {
	const api = usePresentationEditorStore((state) => state.api);
	// The slide's button is the drag handle, so pressing it still opens the slide.
	const { ref, handleRef, isDragging } = useSortable({
		id: slide.frameId,
		index,
		disabled: !canReorder,
	});
	const hidden = slide.settings.hidden;

	return (
		<li
			ref={ref}
			className={cn(
				'group relative rounded-xl p-1.5 transition-[background-color,box-shadow] duration-150',
				isCurrent ? 'bg-primary/10 ring-1 ring-primary/40' : 'hover:bg-muted',
				isDragging && 'z-10 bg-card shadow-lg ring-1 ring-border',
			)}
		>
			<button
				ref={handleRef}
				type="button"
				aria-current={isCurrent ? 'true' : undefined}
				className="flex w-full items-start gap-2 text-left"
				onClick={() => api && goToSlide(api, slide.frameId)}
			>
				<span className="w-4 pt-1 text-right text-xs text-muted-foreground tabular-nums">
					{number ?? '–'}
				</span>
				<span className="relative min-w-0 flex-1">
					<SlideThumbnail slide={slide} className={cn('w-full', hidden && 'opacity-40')} />
					{hidden && (
						<span className="absolute top-1 left-1 inline-flex items-center gap-1 rounded bg-background/90 px-1 text-[10px]">
							<EyeOff className="size-2.5" />
							Skipped
						</span>
					)}
				</span>
			</button>
			<div className="mt-1 flex items-center gap-1 pl-6">
				<div className="min-w-0 flex-1">
					<p className="truncate text-xs font-medium">{slide.name}</p>
					<p className="flex items-center gap-2 text-[11px] text-muted-foreground">
						{index > 0 && <TransitionGlyph transition={slide.settings.transition} />}
						<ClickDots count={clickCount(slide)} />
					</p>
				</div>
				<div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100">
					<SlideActionsMenu slide={slide} />
				</div>
			</div>
		</li>
	);
}
