import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type VisibilityChoiceProps = {
	icon: ReactNode;
	title: string;
	detail: string;
	isChosen: boolean;
	onChoose: () => void;
};

/** One of the two cards for who can find the deck. */
export function VisibilityChoice({
	icon,
	title,
	detail,
	isChosen,
	onChoose,
}: VisibilityChoiceProps) {
	return (
		<button
			type="button"
			aria-pressed={isChosen}
			onClick={onChoose}
			className={cn(
				'flex items-start gap-3 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0',
				isChosen ? 'border-primary bg-primary/5' : 'hover:bg-muted/60',
			)}
		>
			{icon}
			<span className="flex flex-col gap-0.5">
				<span className="text-sm font-medium">{title}</span>
				<span className="text-xs text-muted-foreground">{detail}</span>
			</span>
		</button>
	);
}
