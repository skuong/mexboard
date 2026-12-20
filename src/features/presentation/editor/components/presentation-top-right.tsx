import { Sidebar } from '@excalidraw/excalidraw';
import { Play, Presentation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ShareButton } from '@/features/shared-decks/components/share-button';
import { SharedDeckBar } from '@/features/shared-decks/components/shared-deck-bar';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import { ExportButton } from '../../export/components/export-button';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { PRESENTATION_SIDEBAR_NAME } from '../lib/sidebar-name';
import { startPresentation } from '../lib/start-presentation';

/**
 * The Share, Export and Present buttons, and the button that opens the
 * presentation panel. A deck someone shared shows whose it is instead of Share.
 */
export function PresentationTopRight() {
	const api = usePresentationEditorStore((state) => state.api);
	const hasSlides = usePresentationEditorStore((state) =>
		state.slides.some((slide) => !slide.settings.hidden),
	);
	const sharedDeck = useSharedDeckViewStore((state) => state.openedDeck);
	const canExport = !sharedDeck || sharedDeck.role === 'copy';

	return (
		<div className="flex items-center gap-2">
			{sharedDeck ? <SharedDeckBar key={sharedDeck.deckId} /> : <ShareButton />}
			{canExport && <ExportButton disabled={!hasSlides} />}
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
