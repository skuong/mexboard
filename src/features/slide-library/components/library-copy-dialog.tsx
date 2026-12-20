import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { useCopyLibraryDeck } from '../hooks/use-copy-library-deck';
import { useLibraryCopyLinks } from '../hooks/use-library-copy-links';
import { useLibraryCopyStore } from '../stores/library-copy-store';

/** Asks before saving a deck that a "Copy into Mexboard" link asked for. */
export function LibraryCopyDialog() {
	useLibraryCopyLinks();
	const deckId = useLibraryCopyStore((state) => state.requestedDeckId);
	const dismissRequest = useLibraryCopyStore((state) => state.dismissRequest);
	const isSignedIn = useSyncServer() !== null;
	const copyDeck = useCopyLibraryDeck();

	return (
		<Dialog open={deckId !== null} onOpenChange={(open) => !open && dismissRequest()}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Copy a deck from the slide library?</DialogTitle>
					<DialogDescription>
						{isSignedIn
							? 'Mexboard saves it as a new drawing under Drawing, and opens it. Your own drawings stay as they are.'
							: 'Sign in to Mexboard first, then open the link on the deck page again.'}
					</DialogDescription>
				</DialogHeader>
				{copyDeck.error && <p className="text-sm text-destructive">{copyDeck.error.message}</p>}
				<DialogFooter>
					<Button variant="outline" onClick={dismissRequest}>
						Cancel
					</Button>
					<Button
						disabled={!isSignedIn || deckId === null || copyDeck.isPending}
						onClick={() => deckId && copyDeck.mutate(deckId)}
					>
						{copyDeck.isPending ? 'Copying…' : 'Save a copy'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
