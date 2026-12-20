import { Lock, Users } from 'lucide-react';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { useReceivedDecks } from '../hooks/use-received-decks';
import { ReceivedDeckCard } from './received-deck-card';

/** The Drawing tab's Shared with me list. */
export function ReceivedDecksList() {
	const server = useSyncServer();
	const { data: decks, isLoading, error } = useReceivedDecks();

	if (!server)
		return (
			<ListMessage>Sign in under Settings, Cloud, to see drawings shared with you.</ListMessage>
		);
	if (error) return <ListMessage tone="error">{error.message}</ListMessage>;
	if (isLoading) return <ListMessage>Loading shared drawings…</ListMessage>;
	if (!decks?.length) {
		return (
			<div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
				<Users className="size-7" />
				<span>Nothing shared with you yet.</span>
			</div>
		);
	}
	return (
		<>
			<ul className="flex flex-col gap-3 pt-1">
				{decks.map((deck) => (
					<ReceivedDeckCard key={deck.deckId} deck={deck} />
				))}
			</ul>
			<p className="mt-3 flex gap-1.5 text-xs text-muted-foreground">
				<Lock className="size-3.5 shrink-0" />
				Shared drawings are end-to-end encrypted. Open one to present it, or save a copy if you're
				allowed.
			</p>
		</>
	);
}

function ListMessage({ children, tone }: { children: React.ReactNode; tone?: 'error' }) {
	return (
		<div
			className={`py-8 text-center text-sm ${tone === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}
		>
			{children}
		</div>
	);
}
