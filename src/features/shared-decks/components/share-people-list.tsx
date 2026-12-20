import { Lock } from 'lucide-react';
import { useDrawingShare } from '../hooks/use-drawing-share';
import { useShareDialogFileName } from '../hooks/use-share-dialog-file-name';
import { SharePersonRow } from './share-person-row';

/** Everyone with access, and a reminder of what the encryption covers. */
export function SharePeopleList() {
	const { data: share, isLoading, error } = useDrawingShare(useShareDialogFileName());

	if (isLoading) return <p className="text-sm text-muted-foreground">Loading who has access…</p>;
	if (error) return <p className="text-sm text-destructive">{error.message}</p>;
	return (
		<div className="flex flex-col gap-3">
			{share && (
				<ul className="divide-y">
					{share.people.map((person) => (
						<SharePersonRow key={person.id} person={person} />
					))}
				</ul>
			)}
			<p className="flex gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
				<Lock className="size-4 shrink-0" />
				<span>
					<strong className="font-semibold text-foreground">End-to-end encrypted.</strong> Only the
					people here can open these slides; Mexboard's server can't read them. People who can view
					can still take screenshots.
				</span>
			</p>
		</div>
	);
}
