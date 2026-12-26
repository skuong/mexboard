import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type SettingsGroupProps = {
	title?: string;
	footer?: ReactNode;
	className?: string;
	children: ReactNode;
};

export function SettingsGroup({ title, footer, className, children }: SettingsGroupProps) {
	return (
		<section className={cn('flex flex-col gap-1.5', className)}>
			{title && <h2 className="px-1 text-xs font-medium text-muted-foreground">{title}</h2>}
			<div className="divide-y divide-border overflow-hidden rounded-4xl border bg-card">
				{children}
			</div>
			{footer && <div className="px-1 text-xs text-muted-foreground">{footer}</div>}
		</section>
	);
}
