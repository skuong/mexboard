import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Stands in for a list that is loading, empty or couldn't be read. */
export function ListMessage({ children, tone }: { children: ReactNode; tone?: 'error' }) {
	return (
		<div
			className={cn(
				'py-8 text-center text-sm',
				tone === 'error' ? 'text-destructive' : 'text-muted-foreground',
			)}
		>
			{children}
		</div>
	);
}
