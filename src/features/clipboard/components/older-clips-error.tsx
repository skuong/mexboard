import { Button } from '@/components/ui/button';

type OlderClipsErrorProps = { reason: string; isRetrying: boolean; onRetry: () => void };

export function OlderClipsError({ reason, isRetrying, onRetry }: OlderClipsErrorProps) {
	return (
		<li
			role="alert"
			className="col-span-full flex list-none flex-col items-center gap-2 py-4 text-center text-sm text-muted-foreground"
		>
			<p>Couldn't read older clips.</p>
			<p>{reason}</p>
			<Button variant="outline" size="sm" disabled={isRetrying} onClick={onRetry}>
				Try again
			</Button>
		</li>
	);
}
