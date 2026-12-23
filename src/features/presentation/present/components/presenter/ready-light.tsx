import { cn } from '@/lib/utils';

/** Green once everything has moved into place; amber while the room is still watching it move. */
export function ReadyLight({ ready }: { ready: boolean }) {
	return (
		<span className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
			<span
				className={cn(
					'size-2 rounded-full transition-colors duration-200',
					ready ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse',
				)}
				aria-hidden
			/>
			{ready ? 'Ready' : 'Playing'}
		</span>
	);
}
