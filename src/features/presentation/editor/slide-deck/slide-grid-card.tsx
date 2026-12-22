import { useSortable } from '@dnd-kit/react/sortable';
import { EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import { EASE } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';
import type { DeckSlide } from '../../model/deck';
import { SlideThumbnail } from '../components/slide-thumbnail';
import { TransitionGlyph } from './transition-glyph';

type SlideGridCardProps = {
	slide: DeckSlide;
	index: number;
	number: number | null;
	isCurrent: boolean;
	canReorder: boolean;
	onOpen: () => void;
};

/** One slide in the grid of all slides. Drag it to reorder; double-click to open it. */
export function SlideGridCard({
	slide,
	index,
	number,
	isCurrent,
	canReorder,
	onOpen,
}: SlideGridCardProps) {
	// The slide's button is the drag handle, so pressing it still opens the slide.
	const { ref, handleRef, isDragging } = useSortable({
		id: slide.frameId,
		index,
		disabled: !canReorder,
	});
	const hidden = slide.settings.hidden;

	return (
		<motion.li
			ref={ref}
			initial={{ opacity: 0, y: 14, scale: 0.97 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			transition={{ duration: 0.32, ease: EASE.out, delay: Math.min(index, 12) * 0.03 }}
			className={cn(
				'relative flex flex-col gap-2 rounded-xl p-2',
				isDragging && 'z-10 bg-card shadow-xl ring-1 ring-border',
			)}
		>
			<button
				ref={handleRef}
				type="button"
				onDoubleClick={onOpen}
				onKeyDown={(event) => event.key === 'Enter' && onOpen()}
				aria-label={`Open ${slide.name}`}
				className={cn(
					'relative rounded-lg ring-offset-2 ring-offset-background',
					isCurrent && 'ring-2 ring-primary',
				)}
			>
				<SlideThumbnail slide={slide} className={cn('w-full', hidden && 'opacity-40')} />
				{hidden && (
					<span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded bg-background/90 px-1.5 text-xs">
						<EyeOff className="size-3" />
						Skipped
					</span>
				)}
			</button>
			<p className="flex items-center gap-2 text-sm">
				<b className="tabular-nums">{number ?? '–'}</b>
				<span className="min-w-0 flex-1 truncate">{slide.name}</span>
				{index > 0 && (
					<span className="text-xs text-muted-foreground">
						<TransitionGlyph transition={slide.settings.transition} withLabel={false} />
					</span>
				)}
			</p>
		</motion.li>
	);
}
