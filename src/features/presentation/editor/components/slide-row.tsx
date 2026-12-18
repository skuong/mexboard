import { ArrowDown, ArrowUp, Eye, EyeOff, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { DeckSlide } from '../../model/deck';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { focusSlide } from '../lib/focus-slide';
import { moveItem } from '../lib/move-item';
import { saveSlideOrder, updateSlideSettings } from '../lib/slide-edits';
import { startPresentation } from '../lib/start-presentation';
import { SlideThumbnail } from './slide-thumbnail';

type SlideRowProps = { slide: DeckSlide; index: number; isCurrent: boolean };

export function SlideRow({ slide, index, isCurrent }: SlideRowProps) {
	const api = usePresentationEditorStore((state) => state.api);
	const slides = usePresentationEditorStore((state) => state.slides);
	const pickSlide = usePresentationEditorStore((state) => state.pickSlide);
	if (!api) return null;

	const { hidden } = slide.settings;
	const clickCount = slide.clicks.length - 1;
	const move = (direction: -1 | 1) =>
		saveSlideOrder(
			api,
			moveItem(slides, index, direction).map((each) => each.frameId),
		);
	const pick = () => {
		pickSlide(slide.frameId);
		focusSlide(api, slide.frameId);
	};

	return (
		<li
			className={cn(
				'group flex items-center gap-3 rounded-xl p-2 hover:bg-muted',
				isCurrent && 'bg-muted',
			)}
		>
			<button
				type="button"
				onClick={pick}
				className="flex min-w-0 flex-1 items-center gap-3 text-foreground"
			>
				<span className="w-4 text-right text-xs text-muted-foreground tabular-nums">
					{index + 1}
				</span>
				<div className={cn(hidden && 'opacity-40')}>
					<SlideThumbnail slide={slide} />
				</div>
				<div className="flex min-w-0 flex-col items-start text-left">
					<span className="line-clamp-2 text-sm font-medium">{slide.name}</span>
					<span className="text-xs text-muted-foreground">
						{hidden ? 'Hidden' : clickCount === 1 ? '1 click' : `${clickCount} clicks`}
					</span>
				</div>
			</button>
			<div className="flex flex-col opacity-0 group-hover:opacity-100 focus-within:opacity-100">
				<RowButton label="Move up" onClick={() => move(-1)} disabled={index === 0}>
					<ArrowUp />
				</RowButton>
				<RowButton label="Move down" onClick={() => move(1)} disabled={index === slides.length - 1}>
					<ArrowDown />
				</RowButton>
			</div>
			<div className="flex flex-col opacity-0 group-hover:opacity-100 focus-within:opacity-100">
				<RowButton
					label={hidden ? 'Show in presentation' : 'Skip when presenting'}
					onClick={() => updateSlideSettings(api, slide.frameId, { hidden: !hidden })}
				>
					{hidden ? <EyeOff /> : <Eye />}
				</RowButton>
				<RowButton label="Present from here" onClick={() => startPresentation(api, slide.frameId)}>
					<Play />
				</RowButton>
			</div>
		</li>
	);
}

type RowButtonProps = {
	label: string;
	onClick: () => void;
	disabled?: boolean;
	children: React.ReactNode;
};

function RowButton({ label, onClick, disabled, children }: RowButtonProps) {
	return (
		<Button
			variant="ghost"
			size="icon-xs"
			title={label}
			aria-label={label}
			onClick={onClick}
			disabled={disabled}
		>
			{children}
		</Button>
	);
}
