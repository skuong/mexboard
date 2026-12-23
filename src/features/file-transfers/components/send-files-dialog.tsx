import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { FileNameRow } from '@/features/file-transfers/components/file-name-row';
import { SendFilesDeviceList } from '@/features/file-transfers/components/send-files-device-list';
import { fileNameOf } from '@/features/file-transfers/lib/copied-files';
import { useSendFilesDialogStore } from '@/features/file-transfers/stores/send-files-dialog-store';

/** Picks the devices to send files to. Opened by a drop, a clip's menu, a file manager's menu or a failed send. */
export function SendFilesDialog() {
	const paths = useSendFilesDialogStore((state) => state.paths);
	const close = useSendFilesDialogStore((state) => state.close);
	if (!paths) return null;

	return (
		<Dialog open onOpenChange={(open) => !open && close()}>
			<DialogContent>
				<SendFilesDialogBody key={paths.join('\n')} paths={paths} />
			</DialogContent>
		</Dialog>
	);
}

function SendFilesDialogBody({ paths }: { paths: string[] }) {
	const { initialDeviceIds, error, close } = useSendFilesDialogStore();
	const [pickedIds, setPickedIds] = useState<string[]>(initialDeviceIds);
	const [problem, setProblem] = useState<string | null>(error);
	const [isSending, setIsSending] = useState(false);

	const send = async () => {
		setIsSending(true);
		const result = await commands.sendFilesToDevices(paths, pickedIds);
		setIsSending(false);
		if (result.status === 'error') return setProblem(result.error);
		close();
	};

	const title = paths.length === 1 ? 'Send 1 file' : `Send ${paths.length} files`;
	return (
		<>
			<DialogHeader>
				<DialogTitle>{title}</DialogTitle>
				<DialogDescription>Pick the devices that should get them.</DialogDescription>
			</DialogHeader>
			<ul className="flex max-h-32 flex-col gap-1 overflow-y-auto">
				{paths.map((path) => (
					<FileNameRow key={path} name={fileNameOf(path)} />
				))}
			</ul>
			<SendFilesDeviceList pickedIds={pickedIds} onChange={setPickedIds} />
			<p className="flex items-center gap-1.5 text-xs text-muted-foreground">
				<ShieldCheck className="size-3.5" />
				Encrypted on this computer. The server keeps them for 3 days at most.
			</p>
			{problem && <p className="text-sm text-destructive">{problem}</p>}
			<DialogFooter>
				<Button variant="outline" className="cursor-pointer" onClick={close}>
					Cancel
				</Button>
				<Button
					className="cursor-pointer"
					disabled={isSending || pickedIds.length === 0}
					onClick={() => void send()}
				>
					Send
				</Button>
			</DialogFooter>
		</>
	);
}
