import { cn } from 'cn';
import type { ReactNode } from 'react';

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
