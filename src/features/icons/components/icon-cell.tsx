import { type ReactNode, useEffect, useState } from 'react';
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '@/components/ui/context-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/utils/cn';

type IconCellProps = {
	/** The icon's name, shown in the tooltip and read by screen readers. */
	name: string;
	/** Pastes the icon into the previous app; resolves to whether it worked. */
	onPaste: () => Promise<boolean>;
	/** Right-click menu items, such as "Copy as JSX". */
	menuItems: ReactNode;
	/** The icon preview. */
	children: ReactNode;
	className?: string;
};

/** One square in the icon grid: click to paste, right-click for more ways to copy. */
export function IconCell({ name, onPaste, menuItems, children, className }: IconCellProps) {
	const [wasPasted, setWasPasted] = useState(false);

	useEffect(() => {
		if (!wasPasted) return;
		const timeout = setTimeout(() => setWasPasted(false), 800);
		return () => clearTimeout(timeout);
	}, [wasPasted]);

	return (
		<ContextMenu>
			<ContextMenuTrigger className="size-full">
				<Tooltip>
					<TooltipTrigger
						render={
							<button
								type="button"
								aria-label={name}
								onClick={async () => setWasPasted(await onPaste())}
								className={cn(
									'flex size-full cursor-pointer select-none items-center justify-center rounded-lg bg-muted/60 text-foreground transition-all hover:bg-accent hover:text-accent-foreground active:scale-90',
									className,
									wasPasted && 'bg-green-500/15 text-green-600 dark:text-green-400',
								)}
							>
								{children}
							</button>
						}
					/>
					<TooltipContent side="top">{name}</TooltipContent>
				</Tooltip>
			</ContextMenuTrigger>

			<ContextMenuContent>{menuItems}</ContextMenuContent>
		</ContextMenu>
	);
}
