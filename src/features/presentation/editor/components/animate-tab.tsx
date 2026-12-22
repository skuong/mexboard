import { Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { startPreview } from '../preview/preview-control';
import { BuildStepList } from './build-step-list';
import { SelectionPanel } from './selection-panel';
import { SlideTransitionForm } from './slide-transition-form';

/** Animations of the current slide: the selected step, the build order and the transition. */
export function AnimateTab() {
	const slide = useCurrentSlide();
	const api = usePresentationEditorStore((state) => state.api);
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
			<Section
				title={`Build order on ${slide.name}`}
				action={
					<Button
						variant="outline"
						size="sm"
						disabled={!api || slide.settings.hidden}
						onClick={() => api && void startPreview(api, slide.frameId)}
					>
						<Play data-icon="inline-start" className="fill-current" />
						Preview
					</Button>
				}
			>
				<BuildStepList slide={slide} />
			</Section>
			<Section title="Arrives with">
				<SlideTransitionForm slide={slide} />
			</Section>
		</div>
	);
}

type SectionProps = { title: string; action?: React.ReactNode; children: React.ReactNode };

function Section({ title, action, children }: SectionProps) {
	return (
		<section className="flex flex-col gap-2">
			<div className="flex items-center justify-between gap-2">
				<h3 className="truncate text-sm font-medium">{title}</h3>
				{action}
			</div>
			{children}
		</section>
	);
}
