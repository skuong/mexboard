import { ContextMenuGroup, ContextMenuItem } from '@/components/ui/context-menu';
import { IconCell } from '@/features/icons/components/icon-cell';
import { getLucideCopyFormats } from '@/features/icons/lucide/lucide-copy-formats';
import type { LucideCatalogIcon } from '@/features/icons/lucide/lucide-icon-catalog';
import type { LucideIconStyle } from '@/features/icons/lucide/lucide-icon-style';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { copyToClipboard } from '@/features/icons/utils/icon-clipboard';

type LucideIconCellProps = {
	icon: LucideCatalogIcon;
	style: LucideIconStyle;
};

export function LucideIconCell({ icon, style }: LucideIconCellProps) {
	const addRecentIcon = useRecentIconsStore((state) => state.addRecentIcon);
	const { componentName, Component } = icon;

	return (
		<IconCell
			provider="lucide"
			iconName={componentName}
			label={componentName}
			menuItems={
				<ContextMenuGroup>
					{getLucideCopyFormats(icon, style).map(({ menuLabel, getText }) => (
						<ContextMenuItem
							key={menuLabel}
							onClick={async () => {
								if (await copyToClipboard(await getText())) addRecentIcon('lucide', componentName);
							}}
						>
							{menuLabel}
						</ContextMenuItem>
					))}
				</ContextMenuGroup>
			}
		>
			<Component className="size-5" strokeWidth={style.strokeWidth} aria-hidden="true" />
		</IconCell>
	);
}
