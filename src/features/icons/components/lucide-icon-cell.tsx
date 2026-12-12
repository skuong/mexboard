import { ContextMenuGroup, ContextMenuItem } from '@/components/ui/context-menu';
import { IconCell } from '@/features/icons/components/icon-cell';
import type { LucideCatalogIcon } from '@/features/icons/lucide/lucide-icon-catalog';
import type { LucideIconStyle } from '@/features/icons/lucide/lucide-icon-style';
import {
	lucideIconToSvg,
	lucideImportSnippet,
	lucideJsxSnippet,
} from '@/features/icons/lucide/lucide-snippets';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { copyToClipboard, pasteIntoPreviousApp } from '@/features/icons/utils/icon-clipboard';

type LucideIconCellProps = {
	icon: LucideCatalogIcon;
	style: LucideIconStyle;
};

export function LucideIconCell({ icon, style }: LucideIconCellProps) {
	const addRecentIcon = useRecentIconsStore((state) => state.addRecentIcon);
	const { componentName, Component } = icon;

	const copy = async (text: string) => {
		if (await copyToClipboard(text)) addRecentIcon('lucide', componentName);
	};

	return (
		<IconCell
			name={componentName}
			onPaste={async () => {
				const wasPasted = await pasteIntoPreviousApp(lucideIconToSvg(Component, style));
				if (wasPasted) addRecentIcon('lucide', componentName);
				return wasPasted;
			}}
			menuItems={
				<ContextMenuGroup>
					<ContextMenuItem onClick={() => copy(lucideIconToSvg(Component, style))}>
						Copy SVG
					</ContextMenuItem>
					<ContextMenuItem onClick={() => copy(lucideJsxSnippet(componentName, style))}>
						Copy JSX
					</ContextMenuItem>
					<ContextMenuItem onClick={() => copy(lucideImportSnippet(componentName))}>
						Copy React import
					</ContextMenuItem>
					<ContextMenuItem onClick={() => copy(componentName)}>Copy name</ContextMenuItem>
				</ContextMenuGroup>
			}
		>
			<Component className="size-5" strokeWidth={style.strokeWidth} aria-hidden="true" />
		</IconCell>
	);
}
