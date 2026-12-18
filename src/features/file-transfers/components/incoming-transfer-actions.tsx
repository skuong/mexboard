import { revealItemInDir } from '@tauri-apps/plugin-opener';
import { useState } from 'react';
import { commands, type IncomingTransfer } from '@/bindings';
import { Button } from '@/components/ui/button';
import { TransferProgress } from '@/features/file-transfers/components/transfer-progress';

/** The buttons under a received transfer, which change as it moves along. */
export function IncomingTransferActions({ transfer }: { transfer: IncomingTransfer }) {
	const [problem, setProblem] = useState<string | null>(null);
	const run = async (
		action: () => Promise<{ status: 'ok' } | { status: 'error'; error: string }>,
	) => {
		setProblem(null);
		const result = await action();
		if (result.status === 'error') setProblem(result.error);
	};
	const download = () => void run(() => commands.downloadOfferedFiles(transfer.id));

	return (
		<>
			{transfer.status === 'downloading' && (
				<TransferProgress doneBytes={transfer.receivedBytes} totalBytes={transfer.totalBytes} />
			)}
			<div className="flex justify-end gap-2">
				{transfer.status === 'offered' && (
					<>
						<ActionButton onClick={() => void run(() => commands.declineOfferedFiles(transfer.id))}>
							Not now
						</ActionButton>
						<ActionButton isPrimary onClick={download}>
							Download
						</ActionButton>
					</>
				)}
				{transfer.status === 'downloading' && (
					<ActionButton onClick={() => void run(() => commands.cancelFileTransfer(transfer.id))}>
						Cancel
					</ActionButton>
				)}
				{transfer.status === 'failed' && <ActionButton onClick={download}>Try again</ActionButton>}
				{transfer.status === 'received' && (
					<>
						<ActionButton
							onClick={() => void run(() => commands.writeFilesToClipboard(transfer.savedPaths))}
						>
							Copy
						</ActionButton>
						<ActionButton
							onClick={() => void revealItemInDir(transfer.savedPaths).catch(() => undefined)}
						>
							Show in folder
						</ActionButton>
					</>
				)}
			</div>
			{problem && <p className="text-xs text-destructive">{problem}</p>}
		</>
	);
}

function ActionButton(props: { onClick: () => void; isPrimary?: boolean; children: string }) {
	return (
		<Button
			variant={props.isPrimary ? 'default' : 'outline'}
			size="xs"
			className="cursor-pointer"
			onClick={props.onClick}
		>
			{props.children}
		</Button>
	);
}
