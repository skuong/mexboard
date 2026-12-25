import { NoClipboard } from '@/features/clipboard/components/no-clipboard';
import { NoMatchedClipboard } from '@/features/clipboard/components/no-matched-clipboard';
import { NoPinnedClips } from '@/features/clipboard/components/no-pinned-clips';
import { useClipboardListQuery } from '@/features/clipboard/hooks/use-clipboard-list-query';

/** Says why the clipboard list is empty. */
export function EmptyState() {
	return (
		<div className="flex h-full w-full items-center justify-center">
			<EmptyListReason />
		</div>
	);
}

function EmptyListReason() {
	const { isSearching, isPinnedOnly } = useClipboardListQuery();
	if (isSearching) return <NoMatchedClipboard />;
	if (isPinnedOnly) return <NoPinnedClips />;
	return <NoClipboard />;
}
