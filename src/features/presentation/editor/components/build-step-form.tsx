import { BUILD_EFFECTS, BUILD_EXITS, BUILD_TRIGGERS, type BuildStep } from '../../model/build-step';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { updateBuildStep } from '../lib/build-step-edits';
import { EFFECT_LABELS, EXIT_LABELS, TRIGGER_LABELS } from '../lib/option-labels';
import { FieldMilliseconds } from './field-milliseconds';
import { FieldSelect } from './field-select';

/** Every setting of one animation step. Each change is saved right away. */
export function BuildStepForm({ step }: { step: BuildStep }) {
	const api = usePresentationEditorStore((state) => state.api);
	if (!api) return null;
	const change = (changes: Partial<Omit<BuildStep, 'id'>>) =>
		updateBuildStep(api, step.id, changes);

	return (
		<div className="grid grid-cols-2 gap-3">
			<FieldSelect
				label="Effect"
				value={step.effect}
				options={BUILD_EFFECTS}
				optionLabels={EFFECT_LABELS}
				onChange={(effect) => change({ effect })}
			/>
			<FieldSelect
				label="Starts"
				value={step.trigger}
				options={BUILD_TRIGGERS}
				optionLabels={TRIGGER_LABELS}
				onChange={(trigger) => change({ trigger })}
			/>
			<FieldMilliseconds
				label="Duration"
				valueMs={step.durationMs}
				onChange={(durationMs) => change({ durationMs })}
			/>
			<FieldMilliseconds
				label="Delay"
				valueMs={step.delayMs}
				onChange={(delayMs) => change({ delayMs })}
			/>
			<div className="col-span-2">
				<FieldSelect
					label="Afterwards"
					value={step.exit}
					options={BUILD_EXITS}
					optionLabels={EXIT_LABELS}
					onChange={(exit) => change({ exit })}
				/>
			</div>
		</div>
	);
}
