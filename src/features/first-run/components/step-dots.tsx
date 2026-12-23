import { cn } from '@/lib/utils';

/** Which step of the setup is showing, as dots. */
export function StepDots({ current, total }: { current: number; total: number }) {
	return (
		<div className="flex items-center gap-1.5">
			{Array.from({ length: total }, (_, index) => (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: the dots never reorder
					key={index}
					className={cn(
						'h-1.5 rounded-full transition-all',
						index === current ? 'w-4.5 bg-foreground' : 'w-1.5 bg-muted-foreground/30',
					)}
				/>
			))}
			<span className="ml-1.5 text-xs text-muted-foreground">
				Step {current + 1} of {total}
			</span>
		</div>
	);
}
