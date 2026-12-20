import { RefreshCw } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { usePanelPublication } from '../../hooks/use-panel-publication';

/** Says when the drawing changed after publishing, so people still see the older version. */
export function ChangesSincePublishingNotice() {
	const { deck, hasUnpublishedChanges } = usePanelPublication();
	if (!deck || !hasUnpublishedChanges) return null;

	return (
		<Alert>
			<RefreshCw />
			<AlertTitle>You changed this drawing since publishing</AlertTitle>
			<AlertDescription>People still see version {deck.currentVersion}.</AlertDescription>
		</Alert>
	);
}
