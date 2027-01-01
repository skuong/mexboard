import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { OlderClipsError } from '@/features/clipboard/components/older-clips-error';
import { useClipboardListQuery } from '@/features/clipboard/hooks/use-clipboard-list-query';

export function InfiniteScrollSentinelListItem() {
	const { hasNextPage, fetchNextPage, isFetchingNextPage, isFetchNextPageError, error } =
		useClipboardListQuery();
	const { ref, inView } = useInView();
	const canFetchNextPage = hasNextPage && !isFetchingNextPage && !isFetchNextPageError;

	useEffect(() => {
		if (inView && canFetchNextPage) {
			fetchNextPage();
		}
	}, [inView, canFetchNextPage, fetchNextPage]);

	if (isFetchNextPageError) {
		return (
			<OlderClipsError
				reason={error.message}
				isRetrying={isFetchingNextPage}
				onRetry={() => fetchNextPage()}
			/>
		);
	}

	return (
		<li ref={ref} className="list-none w-full text-center">
			Loading...
		</li>
	);
}
