import { revealItemInDir } from '@tauri-apps/plugin-opener';
import { FolderOpen } from 'lucide-react';
import { ContextMenuGroup, ContextMenuItem } from '@/components/ui/context-menu';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { SendToDevicesSubmenu } from '@/features/file-transfers/components/send-to-devices-submenu';
import { copiedFilePaths, isCopiedFiles } from '@/features/file-transfers/lib/copied-files';

/** Extra menu items on a clip of copied files. Nothing for any other clip. */
export function CopiedFilesMenuItems() {
	const item = useClipboardItem();
	if (!isCopiedFiles(item)) return null;
	const paths = copiedFilePaths(item);

	return (
		<ContextMenuGroup>
			<SendToDevicesSubmenu paths={paths} />
			<ContextMenuItem
				className="cursor-pointer"
				onClick={() => void revealItemInDir(paths[0]).catch(() => undefined)}
			>
				<FolderOpen className="size-4" />
				Show in folder
			</ContextMenuItem>
		</ContextMenuGroup>
	);
}
