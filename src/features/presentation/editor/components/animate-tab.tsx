import { useCurrentSlide } from '../hooks/use-current-slide';
import { BuildStepList } from './build-step-list';
import { SelectionPanel } from './selection-panel';
import { SlideTransitionForm } from './slide-transition-form';

/** Animations of the current slide: the selected step, the build order and the transition. */
export function AnimateTab() {
	const slide = useCurrentSlide();
	if (!slide) {
		return (
			<p className="px-2 py-6 text-center text-sm text-muted-foreground">
				Add a slide first, then select shapes inside it to animate them.
			</p>
		);
	}

	return (
		<div className="flex flex-col gap-5">
			<SelectionPanel />
			<Section title={`Build order on ${slide.name}`}>
				<BuildStepList slide={slide} />
			</Section>
			<Section title="Transition">
				<SlideTransitionForm slide={slide} />
			</Section>
		</div>
	);
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<section className="flex flex-col gap-2">
			<h3 className="text-sm font-medium">{title}</h3>
			{children}
		</section>
	);
}
