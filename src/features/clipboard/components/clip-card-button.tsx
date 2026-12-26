import { cn } from 'cn';
import type { ComponentProps } from 'react';

type ClipCardButtonProps = Omit<ComponentProps<'button'>, 'aria-label' | 'title' | 'type'> & {
	label: string;
	/** Otherwise it shows while the pointer is over the card. */
	isAlwaysShown: boolean;
};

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
