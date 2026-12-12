import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { useClipboardListQuery } from '@/features/clipboard/hooks/use-clipboard-list-query';

export function InfiniteScrollSentinelListItem() {
	const { hasNextPage, fetchNextPage, isFetchingNextPage } = useClipboardListQuery();
	const { ref, inView } = useInView();

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage) {
			fetchNextPage();
		}
	}, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

	return (
		<li ref={ref} className="list-none w-full text-center">
			Loading...
		</li>
	);
}
