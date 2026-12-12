import type { ReactNode } from 'react';
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '@/components/ui/context-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { IconProviderId } from '@/features/icons/icon-provider';
import { useSelectedIconStore } from '@/features/icons/stores/selected-icon-store';
import { cn } from '@/utils/cn';

type IconCellProps = {
	provider: IconProviderId;
	/** The Lucide component name or theSVG slug the sheet opens. */
	iconName: string;
	/** Shown in the tooltip and read by screen readers. */
	label: string;
	/** Right-click menu items, a shortcut for copying without the sheet. */
	menuItems: ReactNode;
	/** The icon preview. */
	children: ReactNode;
	className?: string;
};

/** One tile in the icon grid: click to open its sheet, right-click to copy straight away. */
export function IconCell({
	provider,
	iconName,
	label,
	menuItems,
	children,
	className,
}: IconCellProps) {
	const openIcon = useSelectedIconStore((state) => state.openIcon);
	const isSelected = useSelectedIconStore(
		(state) =>
			state.selectedIcon?.provider === provider && state.selectedIcon.iconName === iconName,
	);

	return (
		<ContextMenu>
			<ContextMenuTrigger className="size-full">
				<Tooltip>
					<TooltipTrigger
						render={
							<button
								type="button"
								aria-label={label}
								aria-haspopup="dialog"
								onClick={() => openIcon(provider, iconName)}
								className={cn(
									'flex size-full cursor-pointer select-none items-center justify-center rounded-lg bg-muted/50 text-foreground transition-[background-color,box-shadow,transform] hover:bg-muted hover:ring-1 hover:ring-border active:scale-95 dark:bg-muted/40 dark:hover:bg-muted/80',
									isSelected && 'bg-muted ring-[1.5px] ring-foreground/50 hover:ring-foreground/50',
									className,
								)}
							>
								{children}
							</button>
						}
					/>
					<TooltipContent side="top">{label}</TooltipContent>
				</Tooltip>
			</ContextMenuTrigger>

			<ContextMenuContent>{menuItems}</ContextMenuContent>
		</ContextMenu>
	);
}
