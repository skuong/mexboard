import type { DeckSlide } from '../../model/deck';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { ArrivalTiles } from '../effect-tiles/arrival-tiles';
import { updateSlideSettings } from '../lib/slide-edits';
import { FieldMilliseconds } from './field-milliseconds';

/** How the presentation moves to this slide from the one before. */
export function SlideTransitionForm({ slide }: { slide: DeckSlide }) {
	const api = usePresentationEditorStore((state) => state.api);
	if (!api) return null;
	const { transition, transitionMs } = slide.settings;

	return (
		<div className="flex flex-col gap-2">
			<ArrivalTiles
				value={transition}
				onChange={(next) => updateSlideSettings(api, slide.frameId, { transition: next })}
			/>
			{transition !== 'cut' && (
				<div className="grid grid-cols-2 gap-3">
					<FieldMilliseconds
						label="Duration"
						valueMs={transitionMs}
						onChange={(next) => updateSlideSettings(api, slide.frameId, { transitionMs: next })}
					/>
				</div>
			)}
			{transition === 'morph' && (
				<p className="text-xs text-muted-foreground">
					Shapes with the same text as on the slide before, or copied with Duplicate slide, move
					into place. To pair two others, select one on each slide.
				</p>
			)}
		</div>
	);
}
