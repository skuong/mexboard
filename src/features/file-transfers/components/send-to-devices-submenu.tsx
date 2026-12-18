import { Send } from 'lucide-react';
import {
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
} from '@/components/ui/context-menu';
import { useReceivingDevices } from '@/features/file-transfers/hooks/use-receiving-devices';
import { sendFilesFromMenu } from '@/features/file-transfers/lib/send-files';
import { useSendFilesDialogStore } from '@/features/file-transfers/stores/send-files-dialog-store';

/** "Send to" on a copied-files clip: one device, every device that can receive, or a choice. */
export function SendToDevicesSubmenu({ paths }: { paths: string[] }) {
	const { devices } = useReceivingDevices();
	const openDialog = useSendFilesDialogStore((state) => state.open);
	const receivingIds = devices.filter((device) => device.canReceiveFiles).map(({ id }) => id);

	return (
		<ContextMenuSub>
			<ContextMenuSubTrigger className="cursor-pointer">
				<Send className="size-4" />
				Send to
			</ContextMenuSubTrigger>
			<ContextMenuSubContent>
				{devices.map((device) => (
					<ContextMenuItem
						key={device.id}
						disabled={!device.canReceiveFiles}
						className="cursor-pointer"
						onClick={() => void sendFilesFromMenu(paths, [device.id])}
					>
						<span className="flex-1">{device.name}</span>
						{!device.canReceiveFiles && (
							<span className="text-xs text-muted-foreground">update needed</span>
						)}
					</ContextMenuItem>
				))}
				{receivingIds.length > 1 && (
					<ContextMenuItem
						className="cursor-pointer"
						onClick={() => void sendFilesFromMenu(paths, receivingIds)}
					>
						All devices
					</ContextMenuItem>
				)}
				{devices.length > 0 && <ContextMenuSeparator />}
				<ContextMenuItem className="cursor-pointer" onClick={() => openDialog(paths)}>
					Choose devices…
				</ContextMenuItem>
			</ContextMenuSubContent>
		</ContextMenuSub>
	);
}
