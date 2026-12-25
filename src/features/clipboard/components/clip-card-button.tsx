import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

type ClipCardButtonProps = Omit<ComponentProps<'button'>, 'aria-label' | 'title' | 'type'> & {
	label: string;
	/** Otherwise it shows while the pointer is over the card. */
	isAlwaysShown: boolean;
};

/** An icon button in the corner of a clip card. */
export function ClipCardButton({ label, isAlwaysShown, className, ...props }: ClipCardButtonProps) {
	return (
		<button
			type="button"
			aria-label={label}
			title={label}
			className={cn(
				'grid size-7 place-items-center rounded-lg border bg-card text-muted-foreground transition-opacity group-hover:opacity-100 focus-visible:opacity-100',
				!isAlwaysShown && 'opacity-0',
				className,
			)}
			{...props}
		/>
	);
}
