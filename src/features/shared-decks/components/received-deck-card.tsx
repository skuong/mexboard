import { Copy, Ellipsis, Lock, LogOut, Play, Presentation } from 'lucide-react';
import type { ReceivedDeck } from '@/bindings';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { drawingName } from '@/features/drawing-files/lib/drawing-name';
import { useReceivedDeckActions } from '../hooks/use-received-deck-actions';
import { roleLabel } from '../lib/share-roles';

/** One deck someone shared: open it, copy it when allowed, or leave it. */
export function ReceivedDeckCard({ deck }: { deck: ReceivedDeck }) {
	const { open, saveCopy, leave } = useReceivedDeckActions(deck.deckId);
	const title = deck.title ?? 'Waiting for the key';
	const error = open.error?.message ?? saveCopy.error?.message ?? leave.error?.message;

	return (
		<li className="relative overflow-hidden rounded-lg ring ring-accent">
			<Button
				variant="ghost"
				className="h-auto w-full items-center justify-start gap-3 rounded-none p-3 pr-11 text-left"
				disabled={!deck.canOpen}
				onClick={() => open.mutate()}
			>
				<span className="grid size-10 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
					{deck.canOpen ? <Presentation className="size-5" /> : <Lock className="size-5" />}
				</span>
				<span className="flex min-w-0 flex-1 flex-col gap-0.5">
					<span className="flex items-center gap-2 truncate font-semibold">
						{title}
						{deck.isNewVersion && <Badge variant="outline">New version</Badge>}
					</span>
					<span className="truncate text-xs font-normal text-muted-foreground">
						From {deck.ownerName} · {roleLabel(deck.role)}
					</span>
					<span className="truncate text-xs font-normal text-muted-foreground">
						{deck.canOpen
							? `Version ${deck.version ?? 1}`
							: `Unlocks when ${deck.ownerName}'s app is online`}
					</span>
					{saveCopy.data && (
						<span className="text-xs font-normal">Saved as {drawingName(saveCopy.data)}</span>
					)}
					{error && <span className="text-xs font-normal text-destructive">{error}</span>}
				</span>
			</Button>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							variant="ghost"
							size="icon-sm"
							className="absolute top-1/2 right-1 -translate-y-1/2"
							aria-label={`Actions for ${title}`}
						/>
					}
				>
					<Ellipsis className="size-4" />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end">
					<DropdownMenuItem disabled={!deck.canOpen} onClick={() => open.mutate()}>
						<Play />
						Open
					</DropdownMenuItem>
					{deck.role === 'copy' && (
						<DropdownMenuItem disabled={!deck.canOpen} onClick={() => saveCopy.mutate()}>
							<Copy />
							Save a copy
						</DropdownMenuItem>
					)}
					<DropdownMenuItem variant="destructive" onClick={() => leave.mutate()}>
						<LogOut />
						Leave
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</li>
	);
}
