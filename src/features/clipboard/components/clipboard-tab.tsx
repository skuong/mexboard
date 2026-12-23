import { ClipboardItemSkeletonList } from '@/components/clipboard-item-skeleton';
import { ClipboardList } from '@/features/clipboard/components/clipboard-list';
import { ClipboardTabHeader } from '@/features/clipboard/components/clipboard-tab-header';
import { useClipboardHistory } from '@/features/clipboard/hooks/use-clipboard-history';
import { useClipboardPerPageLimitStore } from '@/features/clipboard/stores/use-clipboard-per-page-limit-store';
import { FileTransfersSection } from '@/features/file-transfers/components/file-transfers-section';

export function ClipboardTab() {
	const perPageLimit = useClipboardPerPageLimitStore((state) => state.perPageLimit);
	const { isLoaded } = useClipboardHistory(perPageLimit, false);

	return (
		<>
			<ClipboardTabHeader />

			<div className="@container flex-1 overflow-y-auto">
				<FileTransfersSection />
				{!isLoaded ? <ClipboardItemSkeletonList /> : <ClipboardList />}
			</div>
		</>
	);
}
