import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

type IconSectionHeadingProps = {
	title: string;
	/** Quiet text after the title, such as a count. */
	detail?: string;
	/** A control at the right end, such as the style or license menu. */
	action?: ReactNode;
	className?: string;
};

export function IconSectionHeading({ title, detail, action, className }: IconSectionHeadingProps) {
	return (
		<div className={cn('flex h-7 items-center justify-between gap-2 px-4', className)}>
			<div className="flex min-w-0 items-baseline gap-2">
				<h2 className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground/80">
					{title}
				</h2>
				{detail && <span className="truncate text-[11px] text-muted-foreground/70">{detail}</span>}
			</div>
			{action}
		</div>
	);
}
