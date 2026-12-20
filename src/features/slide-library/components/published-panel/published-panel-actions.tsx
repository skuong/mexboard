import { openUrl } from '@tauri-apps/plugin-opener';
import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { useOpenPublishDialog } from '../../hooks/use-open-publish-dialog';
import { usePanelPublication } from '../../hooks/use-panel-publication';
import { deckPageUrl } from '../../lib/library-site';
import { usePublishedPanelStore } from '../../stores/published-panel-store';
import { UnpublishConfirmation } from './unpublish-confirmation';

/** Publish a new version, open the deck's page, or take it down. */
export function PublishedPanelActions() {
	const { deck, hasUnpublishedChanges } = usePanelPublication();
	const closePanel = usePublishedPanelStore((state) => state.closePanel);
	const openPublishDialog = useOpenPublishDialog();
	const [isConfirmingUnpublish, setIsConfirmingUnpublish] = useState(false);
	if (!deck) return null;

	if (isConfirmingUnpublish) {
		return <UnpublishConfirmation onCancel={() => setIsConfirmingUnpublish(false)} />;
	}
	const publishNewVersion = () => {
		closePanel();
		openPublishDialog('check');
	};

	return (
		<DialogFooter className="items-center sm:justify-start">
			<Button variant={hasUnpublishedChanges ? 'default' : 'outline'} onClick={publishNewVersion}>
				Publish version {(deck.currentVersion ?? 0) + 1}
			</Button>
			<Button variant="outline" onClick={() => void openUrl(deckPageUrl(deck.slug))}>
				<ExternalLink data-icon="inline-start" />
				Open page
			</Button>
			<Button
				variant="ghost"
				className="text-destructive sm:ml-auto"
				onClick={() => setIsConfirmingUnpublish(true)}
			>
				Unpublish
			</Button>
		</DialogFooter>
	);
}
