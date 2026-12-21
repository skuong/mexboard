import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDrawingPublication } from '../../hooks/use-drawing-publication';
import { usePublishedPanelStore } from '../../stores/published-panel-store';
import { ChangesSincePublishingNotice } from './changes-since-publishing-notice';
import { DeckLinkRow } from './deck-link-row';
import { PublishedPanelActions } from './published-panel-actions';
import { PublishedStats } from './published-stats';
import { PublishedStatusLine } from './published-status-line';

/** What Share › Publish to slide library opens once the drawing is published. */
export function PublishedPanel() {
	const fileName = usePublishedPanelStore((state) => state.fileName);
	const closePanel = usePublishedPanelStore((state) => state.closePanel);
	const { data: publication, isPending } = useDrawingPublication(fileName);

	return (
		<Dialog open={fileName !== null} onOpenChange={(open) => !open && closePanel()}>
			<DialogContent className="sm:max-w-md *:min-w-0">
				<DialogHeader>
					<DialogTitle>On the slide library</DialogTitle>
				</DialogHeader>
				{isPending && <p className="text-sm text-muted-foreground">Checking the deck…</p>}
				{!isPending && !publication && (
					<p className="text-sm text-muted-foreground">
						This drawing isn't published any more. Publish it again from the Share menu.
					</p>
				)}
				{publication && (
					<>
						<PublishedStatusLine />
						<DeckLinkRow />
						<PublishedStats />
						<ChangesSincePublishingNotice />
						<PublishedPanelActions />
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}
