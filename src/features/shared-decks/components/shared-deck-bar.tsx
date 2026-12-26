import { Copy, Users } from 'lucide-react';
import { useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { drawingName } from '@/features/drawing-files/lib/drawing-name';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { runSharingCommand } from '../lib/run-sharing-command';
import { roleLabel } from '../lib/share-roles';
import { useSharedDeckViewStore } from '../stores/shared-deck-view-store';

/** Says whose deck is open read-only, and offers a copy when the owner allows it. */
export function SharedDeckBar() {
	const deck = useSharedDeckViewStore((state) => state.openedDeck);
	const server = useSyncServer();
	const [savedAs, setSavedAs] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	if (!deck) return null;

	const saveCopy = async () => {
		setError(null);
		try {
			if (!server) throw new Error('Sign in to save a copy.');
			setSavedAs(await runSharingCommand(commands.saveReceivedDeckCopy(server, deck.deckId)));
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : String(failure));
		}
	};

	return (
		<div className="flex items-center gap-2 rounded-lg border bg-background px-3 py-1 text-sm">
			<Users className="size-4 text-muted-foreground" />
			<span className="whitespace-nowrap">
				Shared by <strong className="font-semibold">{deck.ownerName}</strong> ·{' '}
				{roleLabel(deck.role)} · Version {deck.version}
			</span>
			{deck.role === 'copy' && (
				<Button
					size="sm"
					variant="outline"
					disabled={savedAs !== null}
					onClick={() => void saveCopy()}
				>
					<Copy data-icon="inline-start" />
					{savedAs ? `Saved as ${drawingName(savedAs)}` : 'Save a copy'}
				</Button>
			)}
			{error && <span className="text-destructive">{error}</span>}
		</div>
	);
}
