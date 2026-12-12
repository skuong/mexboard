import { Button } from '@/components/ui/button';

/** A centred note in place of an icon list, such as while it loads. */
export function IconPaneMessage({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex h-32 flex-col items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground">
			{children}
		</div>
	);
}

type IconPaneErrorProps = { message: string; isRetrying: boolean; onRetry: () => void };

/** Shown when an icon list couldn't load, with a way to try again. */
export function IconPaneError({ message, isRetrying, onRetry }: IconPaneErrorProps) {
	return (
		<IconPaneMessage>
			<span>{message}</span>
			<Button
				variant="outline"
				size="sm"
				className="cursor-pointer"
				disabled={isRetrying}
				onClick={onRetry}
			>
				Try again
			</Button>
		</IconPaneMessage>
	);
}
