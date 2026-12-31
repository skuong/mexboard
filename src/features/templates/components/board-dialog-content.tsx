import { cn } from 'cn';
import type { PropsWithChildren } from 'react';
import { DialogContent } from '@/components/ui/dialog';

/** A dialog that fills the window with a dotted board, like the slide library on mexboard.com. */
export function BoardDialogContent({ children }: PropsWithChildren) {
	return (
		<DialogContent
			className={cn(
				'inset-0 flex max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-background p-0 text-foreground',
				'bg-[radial-gradient(var(--border)_1.2px,transparent_1.2px)] bg-size-[22px_22px]',
				'data-ending-style:scale-100 data-starting-style:scale-100',
			)}
		>
			{children}
		</DialogContent>
	);
}
