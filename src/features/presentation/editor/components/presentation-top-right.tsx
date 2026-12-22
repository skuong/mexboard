import { Sidebar } from '@excalidraw/excalidraw';
import { Presentation } from 'lucide-react';
import { SharedDeckBar } from '@/features/shared-decks/components/shared-deck-bar';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import { ExportButton } from '../../export/components/export-button';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { PRESENTATION_SIDEBAR_NAME } from '../lib/sidebar-name';
import { PresentButton } from './present-button';
import { ShareMenu } from './share-menu';

/**
 * The Share menu, the Export and Present buttons, and the button that opens the
 * presentation panel. A deck someone shared shows whose it is instead of Share.
 */
export function PresentationTopRight() {
	const hasSlides = usePresentationEditorStore((state) =>
		state.slides.some((slide) => !slide.settings.hidden),
	);
	const sharedDeck = useSharedDeckViewStore((state) => state.openedDeck);
	const canExport = !sharedDeck || sharedDeck.role === 'copy';

	return (
		<div className="flex items-center gap-2">
			{sharedDeck ? <SharedDeckBar key={sharedDeck.deckId} /> : <ShareMenu />}
			{canExport && <ExportButton disabled={!hasSlides} />}
			<PresentButton />
			<Sidebar.Trigger
				name={PRESENTATION_SIDEBAR_NAME}
				title="Slides and animations"
				icon={<Presentation className="size-4" />}
			/>
		</div>
	);
}
