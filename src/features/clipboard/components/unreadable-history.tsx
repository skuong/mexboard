import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from '@/components/ui/empty';
import { useClipboardListQuery } from '@/features/clipboard/hooks/use-clipboard-list-query';

export function UnreadableHistory() {
	const { error, refetch, isFetching } = useClipboardListQuery();

	return (
		<Empty role="alert">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<TriangleAlert />
				</EmptyMedia>

				<EmptyTitle>Couldn't Read Your History</EmptyTitle>

				<EmptyDescription>{error?.message}</EmptyDescription>
			</EmptyHeader>

			<EmptyContent>
				<Button variant="outline" size="sm" disabled={isFetching} onClick={() => refetch()}>
					Try again
				</Button>
			</EmptyContent>
		</Empty>
	);
}
