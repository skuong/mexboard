import { useRef } from 'react';
import { useClipPickingKeys } from '@/features/clip-picking/hooks/use-clip-picking-keys';
import { ClipboardList } from '@/features/clipboard/components/clipboard-list';
import { ClipboardTabHeader } from '@/features/clipboard/components/clipboard-tab-header';
import { usePinShortcuts } from '@/features/clipboard/hooks/use-pin-shortcuts';
import { FileTransfersSection } from '@/features/file-transfers/components/file-transfers-section';

export function ClipboardTab() {
	const tabRef = useRef<HTMLDivElement>(null);
	usePinShortcuts(tabRef);
	useClipPickingKeys(tabRef);

	return (
		<>
			<ClipboardTabHeader />

			<div ref={tabRef} className="@container flex-1 overflow-y-auto">
				<FileTransfersSection />
				<ClipboardList />
			</div>
		</>
	);
}
