import type { SharePerson } from '@/bindings';
import { cn } from '@/lib/utils';
import { useShareActions } from '../hooks/use-share-actions';
import { useShareDialogFileName } from '../hooks/use-share-dialog-file-name';
import { describeSharePerson } from '../lib/describe-share-person';
import { RoleMenu } from './role-menu';

/** One person with access: who they are, where they stand, and their role. */
export function SharePersonRow({ person }: { person: SharePerson }) {
	const { changeRole, removePerson } = useShareActions(useShareDialogFileName());
	const busy = changeRole.isPending || removePerson.isPending;
	const waiting = person.state !== 'ready';
	const initial = (person.name ?? person.email).charAt(0).toUpperCase();
	const error = changeRole.error?.message ?? removePerson.error?.message;

	return (
		<li className="flex items-center gap-3 py-2">
			<span
				className={cn(
					'grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold',
					waiting ? 'bg-muted text-muted-foreground' : 'bg-foreground text-background',
				)}
			>
				{initial}
			</span>
			<span className="min-w-0 flex-1">
				<span className="block truncate">{person.name ?? person.email}</span>
				<span className="block truncate text-xs text-muted-foreground">
					{person.name ? `${person.email} · ` : ''}
					{describeSharePerson(person)}
				</span>
				{error && <span className="block text-xs text-destructive">{error}</span>}
			</span>
			{person.role !== 'owner' && (
				<RoleMenu
					role={person.role}
					disabled={busy}
					onChange={(role) => changeRole.mutate({ memberId: person.id, role })}
					onRemove={() => removePerson.mutate(person.id)}
				/>
			)}
		</li>
	);
}
