import { openUrl } from '@tauri-apps/plugin-opener';
import type { ThesvgIcon } from '@/bindings';
import {
	ContextMenuGroup,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuSeparator,
} from '@/components/ui/context-menu';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { getThesvgCopyFormats } from '@/features/icons/thesvg/thesvg-copy-formats';
import { describeThesvgLicense } from '@/features/icons/thesvg/thesvg-license';
import { copyToClipboard } from '@/features/icons/utils/icon-clipboard';

/** The right-click shortcut on a logo: copy its default version without opening the sheet. */
export function ThesvgIconMenu({ icon }: { icon: ThesvgIcon }) {
	const addRecentIcon = useRecentIconsStore((state) => state.addRecentIcon);

	return (
		<>
			<ContextMenuGroup>
				{getThesvgCopyFormats(icon, 'default').map(({ menuLabel, getText }) => (
					<ContextMenuItem
						key={menuLabel}
						onClick={async () => {
							try {
								if (await copyToClipboard(await getText())) addRecentIcon('thesvg', icon.slug);
							} catch (error) {
								console.error(`Couldn't copy the ${icon.title} logo`, error);
							}
						}}
					>
						{menuLabel}
					</ContextMenuItem>
				))}
			</ContextMenuGroup>

			<ContextMenuSeparator />

			<ContextMenuGroup>
				<ContextMenuLabel className="max-w-56 whitespace-normal text-xs">
					License: {describeThesvgLicense(icon.license)}
				</ContextMenuLabel>
				{icon.guidelinesUrl && (
					<ContextMenuItem onClick={() => icon.guidelinesUrl && openUrl(icon.guidelinesUrl)}>
						Open brand guidelines
					</ContextMenuItem>
				)}
			</ContextMenuGroup>
		</>
	);
}
