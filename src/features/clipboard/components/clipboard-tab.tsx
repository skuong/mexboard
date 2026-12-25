import { useRef } from 'react';
import { ClipboardItemSkeletonList } from '@/components/clipboard-item-skeleton';
import { useClipPickingKeys } from '@/features/clip-picking/hooks/use-clip-picking-keys';
import { ClipboardList } from '@/features/clipboard/components/clipboard-list';
import { ClipboardTabHeader } from '@/features/clipboard/components/clipboard-tab-header';
import { useClipboardHistory } from '@/features/clipboard/hooks/use-clipboard-history';
import { usePinShortcuts } from '@/features/clipboard/hooks/use-pin-shortcuts';
import { useClipboardPerPageLimitStore } from '@/features/clipboard/stores/use-clipboard-per-page-limit-store';
import { FileTransfersSection } from '@/features/file-transfers/components/file-transfers-section';

export function ClipboardTab() {
	const perPageLimit = useClipboardPerPageLimitStore((state) => state.perPageLimit);
	const tabRef = useRef<HTMLDivElement>(null);
	usePinShortcuts(tabRef);
	useClipPickingKeys(tabRef);
	const { isLoaded } = useClipboardHistory(perPageLimit, false);

	return (
		<>
			<ClipboardTabHeader />

			<div ref={tabRef} className="@container flex-1 overflow-y-auto">
				<FileTransfersSection />
				{!isLoaded ? <ClipboardItemSkeletonList /> : <ClipboardList />}
			</div>
		</>
	);
}
