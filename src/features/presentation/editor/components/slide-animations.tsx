import { Play } from 'lucide-react';
import { type ReactNode, type Ref, useRef } from 'react';
import { Button } from '@/components/ui/button';
import type { DeckSlide } from '../../model/deck';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useRevealPanelPart } from '../hooks/use-reveal-panel-part';
import { startPreview } from '../preview/preview-control';
import { BuildStepList } from './build-step-list';
import { SelectionPanel } from './selection-panel';
import { SlideTransitionForm } from './slide-transition-form';

export function SlideAnimations({ slide }: { slide: DeckSlide }) {
	const api = usePresentationEditorStore((state) => state.api);
	const buildOrderRef = useRef<HTMLElement>(null);
	useRevealPanelPart('animations', () => buildOrderRef.current?.scrollIntoView());

	return (
		<div className="relative flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 pt-3 pb-4">
			<SelectionPanel />
			<Section
				ref={buildOrderRef}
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

type SectionProps = {
	title: string;
	action?: ReactNode;
	children: ReactNode;
	ref?: Ref<HTMLElement>;
};

function Section({ title, action, children, ref }: SectionProps) {
	return (
		<section ref={ref} className="flex scroll-mt-3 flex-col gap-2">
			<div className="flex items-center justify-between gap-2">
				<h3 className="truncate text-sm font-medium">{title}</h3>
				{action}
			</div>
			{children}
		</section>
	);
}
