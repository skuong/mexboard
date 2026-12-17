import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useClearClipboardHistory } from '@/features/clipboard/hooks/use-clear-clipboard-history';
import { useHasClipboardHistory } from '@/features/clipboard/hooks/use-has-clipboard-history';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';
import { ConfirmDialog } from '@/features/sync-encryption/components/confirm-dialog';

/** Clears the clipboard history after the user confirms, since it can't be undone. */
export function ClearHistoryRow() {
	const hasHistory = useHasClipboardHistory();
	const clearHistory = useClearClipboardHistory();
	const [isConfirmOpen, setIsConfirmOpen] = useState(false);

	return (
		<>
			<SettingsButtonRow
				icon={Trash2}
				label="Clear history"
				description={hasHistory ? 'Removes every clip on this computer' : 'Your history is empty'}
				isDestructive
				disabled={!hasHistory}
				onClick={() => setIsConfirmOpen(true)}
			/>
			<ConfirmDialog
				isOpen={isConfirmOpen}
				onClose={() => setIsConfirmOpen(false)}
				title="Clear your clipboard history?"
				description="Every clip saved on this computer is removed. This can't be undone."
				confirmLabel="Clear history"
				onConfirm={clearHistory}
			/>
		</>
	);
}
