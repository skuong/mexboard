import { Skeleton } from '@/components/ui/skeleton';

const PLACEHOLDER_KEYS = Array.from({ length: 9 }, (_, index) => `placeholder-${index}`);

export function GifFeedLoading() {
	return (
		<div role="status" aria-label="Loading GIFs" className="grid grid-cols-3 gap-2 px-4 pt-2">
			{PLACEHOLDER_KEYS.map((key) => (
				<Skeleton key={key} className="aspect-square rounded-lg" />
			))}
		</div>
	);
}
