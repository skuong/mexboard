import { commands, type IncomingTransfer } from '@/bindings';
import { IncomingTransferActions } from '@/features/file-transfers/components/incoming-transfer-actions';
import { TransferCard } from '@/features/file-transfers/components/transfer-card';
import { useDeviceName } from '@/features/file-transfers/hooks/use-receiving-devices';
import { formatFileSize } from '@/features/file-transfers/lib/format-file-size';

const STATUS_SUMMARY: Record<IncomingTransfer['status'], string> = {
	offered: 'Waiting for you',
	downloading: 'Downloading',
	received: 'Saved',
	failed: "Couldn't download",
	withdrawn: 'The sender took these back',
};

function describeStatus({ error, status, isDirect }: IncomingTransfer): string {
	if (error) return error;
	if (isDirect && status === 'downloading') return 'Receiving on your network';
	return STATUS_SUMMARY[status];
}

/** Files another device sent to this computer. */
export function IncomingTransferCard({ transfer }: { transfer: IncomingTransfer }) {
	const deviceName = useDeviceName();
	const from = `From ${deviceName(transfer.fromDeviceId)}`;
	const size = formatFileSize(transfer.totalBytes ?? 0);
	const canDismiss = ['received', 'failed', 'withdrawn'].includes(transfer.status);

	return (
		<TransferCard
			files={transfer.files}
			summary={`${from} · ${size} · ${describeStatus(transfer)}`}
			onDismiss={canDismiss ? () => void commands.dismissFileTransfer(transfer.id) : undefined}
		>
			<IncomingTransferActions transfer={transfer} />
		</TransferCard>
	);
}
