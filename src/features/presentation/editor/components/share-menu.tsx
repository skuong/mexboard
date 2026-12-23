import { ChevronDown, Globe, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ShareDialog } from '@/features/shared-decks/components/share-dialog';
import { useShareDialogStore } from '@/features/shared-decks/stores/share-dialog-store';
import { PublishDialog } from '@/features/slide-library/components/publish-dialog/publish-dialog';
import { PublishedPanel } from '@/features/slide-library/components/published-panel/published-panel';
import { useOpenPublishing } from '@/features/slide-library/hooks/use-open-publishing';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { TopBarLabel } from './top-bar-label';

/** Share with other accounts, or publish to the public slide library on mexboard.com. */
export function ShareMenu() {
	const fileName = usePresentationEditorStore((state) => state.drawingFileName);
	const isSignedIn = useSyncServer() !== null;
	const openShareDialog = useShareDialogStore((state) => state.openDialog);
	const { openPublishing, isPublished, isChecking } = useOpenPublishing();

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger
					disabled={fileName === null}
					title={fileName ? 'Share' : 'Save the drawing to share it'}
					render={<Button size="sm" variant="outline" />}
				>
					<Users data-icon="inline-start" />
					<TopBarLabel>Share</TopBarLabel>
					<ChevronDown data-icon="inline-end" />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-64">
					<DropdownMenuItem onClick={() => fileName && openShareDialog(fileName)}>
						<Users />
						Share with people
					</DropdownMenuItem>
					<DropdownMenuItem disabled={!isSignedIn || isChecking} onClick={openPublishing}>
						<Globe />
						{isPublished ? 'On the slide library' : 'Publish to slide library'}
						{!isSignedIn && <span className="ml-auto text-xs text-muted-foreground">Sign in</span>}
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			<ShareDialog />
			<PublishDialog />
			<PublishedPanel />
		</>
	);
}
