import { Sidebar } from '@excalidraw/excalidraw';
import { Play, Presentation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ShareButton } from '@/features/shared-decks/components/share-button';
import { ExportButton } from '../../export/components/export-button';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { PRESENTATION_SIDEBAR_NAME } from '../lib/sidebar-name';
import { startPresentation } from '../lib/start-presentation';

/** The Share, Export and Present buttons, and the button that opens the presentation panel. */
export function PresentationTopRight() {
	const api = usePresentationEditorStore((state) => state.api);
	const hasSlides = usePresentationEditorStore((state) =>
		state.slides.some((slide) => !slide.settings.hidden),
	);

	return (
		<div className="flex items-center gap-2">
			<ShareButton />
			<ExportButton disabled={!hasSlides} />
			<Button
				size="sm"
				disabled={!api || !hasSlides}
				title={hasSlides ? 'Present from the first slide' : 'Add a frame to present'}
				onClick={() => api && startPresentation(api)}
			>
				<Play data-icon="inline-start" />
				Present
			</Button>
			<Sidebar.Trigger
				name={PRESENTATION_SIDEBAR_NAME}
				title="Slides and animations"
				icon={<Presentation className="size-4" />}
			/>
		</div>
	);
}
