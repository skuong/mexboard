import { cn } from '@/lib/utils';
import type { DeckSlide } from '../../model/deck';
import { stepLabel } from '../../model/element-label';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { usePreviewedClick } from '../preview/use-previewed-click';
import { BuildStepRow } from './build-step-row';

/** The slide's animation steps, grouped by the click that plays them. */
export function BuildStepList({ slide }: { slide: DeckSlide }) {
	const elements = usePresentationEditorStore((state) => state.elements);
	const byId = new Map(elements.map((element) => [element.id, element]));
	const orderedStepIds = slide.clicks.flatMap((click) => click.steps.map(({ step }) => step.id));
	// The click playing in the preview lights up, so the list and the canvas read together.
	const previewedClick = usePreviewedClick(slide.frameId);

	if (orderedStepIds.length === 0) {
		return (
			<p className="text-sm text-muted-foreground">
				Nothing animates on this slide yet. Everything shows when the slide appears.
			</p>
		);
	}

	return (
		<ol className="flex flex-col gap-3">
			{slide.clicks.map((click, clickIndex) =>
				click.steps.length === 0 ? null : (
					// Clicks have no id of their own; their place in the slide names them.
					// biome-ignore lint/suspicious/noArrayIndexKey: see above.
					<li
						key={clickIndex}
						className={cn(
							'flex flex-col gap-1 rounded-lg transition-shadow duration-200',
							previewedClick === clickIndex && 'bg-primary/5 ring-1 ring-primary/40',
						)}
					>
						<span className="text-xs font-medium text-muted-foreground">
							{clickIndex === 0 ? 'When the slide appears' : `Click ${clickIndex}`}
						</span>
						<ol className="flex flex-col gap-1">
							{click.steps.map(({ step, elementIds }) => (
								<BuildStepRow
									key={step.id}
									slide={slide}
									step={step}
									elementIds={elementIds}
									label={stepLabel(elementIds.flatMap((id) => byId.get(id) ?? []))}
									orderedStepIds={orderedStepIds}
								/>
							))}
						</ol>
					</li>
				),
			)}
		</ol>
	);
}
