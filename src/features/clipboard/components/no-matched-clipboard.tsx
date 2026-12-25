import { SearchX } from 'lucide-react';
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from '@/components/ui/empty';
import { useClipboardListQuery } from '@/features/clipboard/hooks/use-clipboard-list-query';

export function NoMatchedClipboard() {
	const { searchQuery, isPinnedOnly } = useClipboardListQuery();

	return (
		<Empty>
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<SearchX />
				</EmptyMedia>

				<EmptyTitle>No Matches</EmptyTitle>

				<EmptyDescription>
					{isPinnedOnly ? 'No pinned clip' : 'Nothing in your history'} contains every word of “
					{searchQuery}”. Press Escape to clear the search.
				</EmptyDescription>
			</EmptyHeader>
		</Empty>
	);
}
