import { ArrowDown, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { BuildStep } from '../../model/build-step';
import type { DeckSlide } from '../../model/deck';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { saveStepOrder } from '../lib/build-step-edits';
import { moveItem } from '../lib/move-item';
import { EFFECT_LABELS, TRIGGER_LABELS } from '../lib/option-labels';

type BuildStepRowProps = {
	slide: DeckSlide;
	step: BuildStep;
	elementIds: string[];
	label: string;
	orderedStepIds: string[];
};

/** One step in the list. Pressing it selects its shapes, so the form above edits it. */
export function BuildStepRow({
	slide,
	step,
	elementIds,
	label,
	orderedStepIds,
}: BuildStepRowProps) {
	const api = usePresentationEditorStore((state) => state.api);
	const selectedIds = usePresentationEditorStore((state) => state.selectedElementIds);
	if (!api) return null;

	const position = orderedStepIds.indexOf(step.id);
	const isSelected = elementIds.some((id) => selectedIds.includes(id));
	const select = () =>
		api.updateScene({
			appState: { selectedElementIds: Object.fromEntries(elementIds.map((id) => [id, true])) },
		});
	const move = (direction: -1 | 1) =>
		saveStepOrder(api, slide, moveItem(orderedStepIds, position, direction));

	return (
		<li
			className={cn(
				'group flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted',
				isSelected && 'bg-muted',
			)}
		>
			<button
				type="button"
				onClick={select}
				className="flex min-w-0 flex-1 items-center gap-2 text-foreground"
			>
				<span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold text-background tabular-nums">
					{position + 1}
				</span>
				<span className="flex min-w-0 flex-col items-start text-left">
					<span className="w-full truncate text-sm">{label}</span>
					<span className="text-xs text-muted-foreground">
						{EFFECT_LABELS[step.effect]} · {TRIGGER_LABELS[step.trigger]}
					</span>
				</span>
			</button>
			<div className="flex opacity-0 group-hover:opacity-100 focus-within:opacity-100">
				<Button
					variant="ghost"
					size="icon-xs"
					aria-label="Play earlier"
					title="Play earlier"
					disabled={position === 0}
					onClick={() => move(-1)}
				>
					<ArrowUp />
				</Button>
				<Button
					variant="ghost"
					size="icon-xs"
					aria-label="Play later"
					title="Play later"
					disabled={position === orderedStepIds.length - 1}
					onClick={() => move(1)}
				>
					<ArrowDown />
				</Button>
			</div>
		</li>
	);
}
