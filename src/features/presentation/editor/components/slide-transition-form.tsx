import type { DeckSlide } from '../../model/deck';
import { SLIDE_TRANSITIONS } from '../../model/slide-settings';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { TRANSITION_LABELS } from '../lib/option-labels';
import { updateSlideSettings } from '../lib/slide-edits';
import { FieldMilliseconds } from './field-milliseconds';
import { FieldSelect } from './field-select';

/** How the presentation moves to this slide from the one before. */
export function SlideTransitionForm({ slide }: { slide: DeckSlide }) {
	const api = usePresentationEditorStore((state) => state.api);
	if (!api) return null;
	const { transition, transitionMs } = slide.settings;

	return (
		<div className="grid grid-cols-2 gap-3">
			<FieldSelect
				label="Arrive with"
				value={transition}
				options={SLIDE_TRANSITIONS}
				optionLabels={TRANSITION_LABELS}
				onChange={(next) => updateSlideSettings(api, slide.frameId, { transition: next })}
			/>
			{transition !== 'cut' && (
				<FieldMilliseconds
					label="Duration"
					valueMs={transitionMs}
					onChange={(next) => updateSlideSettings(api, slide.frameId, { transitionMs: next })}
				/>
			)}
		</div>
	);
}
