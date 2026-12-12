import { gifErrorMessage } from '@/features/klipy/utils/gif-error-message';

export function GifFeedError({ error }: { error: unknown }) {
	return (
		<div className="flex h-32 items-center justify-center px-4 text-center text-sm text-muted-foreground">
			{gifErrorMessage(error)}
		</div>
	);
}
