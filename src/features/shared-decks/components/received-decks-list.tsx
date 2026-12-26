import { Lock, Users } from 'lucide-react';
import { ListMessage } from '@/components/list-message';
import { ConfirmEmailForm } from '@/features/email-proof/components/confirm-email-form';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { useReceivedDecks } from '../hooks/use-received-decks';
import { ReceivedDeckCard } from './received-deck-card';

/** The Drawing tab's Shared with me list. */
export function ReceivedDecksList() {
	const server = useSyncServer();
	const { data: received, isLoading, error, refetch } = useReceivedDecks();

	if (!server)
		return (
			<ListMessage>Sign in under Settings, Cloud, to see drawings shared with you.</ListMessage>
		);
	if (error) return <ListMessage tone="error">{error.message}</ListMessage>;
	if (isLoading || !received) return <ListMessage>Loading shared drawings…</ListMessage>;
	const { decks, emailProven } = received;
	if (decks.length === 0 && emailProven) {
		return (
			<div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
				<Users className="size-7" />
				<span>Nothing shared with you yet.</span>
			</div>
		);
	}
	return (
		<div className="flex flex-col gap-3 pt-1">
			{!emailProven && (
				<ConfirmEmailForm
					reason="Confirm your email to see drawings people shared with it."
					onConfirmed={() => refetch()}
				/>
			)}
			{decks.length > 0 && (
				<>
					<ul className="flex flex-col gap-3">
						{decks.map((deck) => (
							<ReceivedDeckCard key={deck.deckId} deck={deck} />
						))}
					</ul>
					<p className="flex gap-1.5 text-xs text-muted-foreground">
						<Lock className="size-3.5 shrink-0" />
						Shared drawings are end-to-end encrypted. Open one to present it, or save a copy if
						you're allowed.
					</p>
				</>
			)}
		</div>
	);
}
