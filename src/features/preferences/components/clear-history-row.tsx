import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useClearClipboardHistory } from '@/features/clipboard/hooks/use-clear-clipboard-history';
import { useHasUnpinnedClips } from '@/features/clipboard/hooks/use-has-unpinned-clips';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';
import { ConfirmDialog } from '@/features/sync-encryption/components/confirm-dialog';

/** Clears the unpinned clips after the user confirms, since it can't be undone. */
export function ClearHistoryRow() {
	const hasClipsToClear = useHasUnpinnedClips();
	const clearHistory = useClearClipboardHistory();
	const [isConfirmOpen, setIsConfirmOpen] = useState(false);

	return (
		<>
			<SettingsButtonRow
				icon={Trash2}
				label="Clear history"
				description={
					hasClipsToClear
						? 'Removes every clip on this computer except pinned ones'
						: 'There are no clips to clear'
				}
				isDestructive
				disabled={!hasClipsToClear}
				onClick={() => setIsConfirmOpen(true)}
			/>
			<ConfirmDialog
				isOpen={isConfirmOpen}
				onClose={() => setIsConfirmOpen(false)}
				title="Clear your clipboard history?"
				description="Every clip on this computer is removed, except the pinned ones. This can't be undone."
				confirmLabel="Clear history"
				onConfirm={clearHistory}
			/>
		</>
	);
}
