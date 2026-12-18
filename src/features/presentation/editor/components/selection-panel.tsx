import { Sparkles, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { removeBuildStep, setElementsBuildStep } from '../lib/build-step-edits';
import { newBuildStep } from '../lib/new-build-step';
import { selectionTarget } from '../lib/selection-target';
import { BuildStepForm } from './build-step-form';

/** Adds, changes or removes the animation of the selected shapes. */
export function SelectionPanel() {
	const api = usePresentationEditorStore((state) => state.api);
	const elements = usePresentationEditorStore((state) => state.elements);
	const slides = usePresentationEditorStore((state) => state.slides);
	const selectedIds = usePresentationEditorStore((state) => state.selectedElementIds);
	const target = useMemo(
		() => selectionTarget(selectedIds, elements, slides),
		[selectedIds, elements, slides],
	);
	if (!api) return null;

	if (target.kind === 'none') {
		return <Hint>Select shapes inside a slide to animate them.</Hint>;
	}
	if (target.kind === 'outsideSlide') {
		return (
			<Hint>Animations work on shapes inside one slide. Move the shapes into a frame first.</Hint>
		);
	}

	const animateTogether = () =>
		setElementsBuildStep(api, target.elementIds, newBuildStep(target.slide));
	const count = target.elementIds.length;
	const what = count === 1 ? 'this shape' : `these ${count} shapes`;

	if (target.kind === 'mixed') {
		return (
			<Panel title="The selected shapes animate in different steps">
				<Button size="sm" onClick={animateTogether}>
					Animate {what} together
				</Button>
			</Panel>
		);
	}
	if (!target.step) {
		return (
			<Panel title={`Animate ${what}`}>
				<Button size="sm" onClick={animateTogether}>
					<Sparkles data-icon="inline-start" />
					Add animation
				</Button>
			</Panel>
		);
	}
	const { step } = target;
	return (
		<Panel title="Selected step">
			<BuildStepForm step={step} />
			<Button variant="ghost" size="sm" onClick={() => removeBuildStep(api, step.id)}>
				<Trash2 data-icon="inline-start" />
				Remove animation
			</Button>
		</Panel>
	);
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<section className="flex flex-col gap-3 rounded-xl border border-border p-3">
			<h3 className="text-sm font-medium">{title}</h3>
			{children}
		</section>
	);
}

function Hint({ children }: { children: React.ReactNode }) {
	return (
		<p className="rounded-xl border border-dashed border-border p-3 text-sm text-muted-foreground">
			{children}
		</p>
	);
}
