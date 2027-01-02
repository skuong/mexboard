import { commands, type OutgoingTransfer } from '@/bindings';
import { Button } from '@/components/ui/button';
import { ServerRouteNotes } from '@/features/file-transfers/components/server-route-notes';
import { TransferCard } from '@/features/file-transfers/components/transfer-card';
import { TransferProgress } from '@/features/file-transfers/components/transfer-progress';
import { useDeviceName } from '@/features/file-transfers/hooks/use-receiving-devices';
import { listDeviceNames } from '@/features/file-transfers/lib/describe-files';

export function OutgoingTransferCard({ transfer }: { transfer: OutgoingTransfer }) {
	const deviceName = useDeviceName();
	const recipients = listDeviceNames(transfer.toDeviceIds.map(deviceName));
	const waitingCount = transfer.toDeviceIds.length - transfer.deliveries.length;
	const cancel = () => void commands.cancelFileTransfer(transfer.id);
	const dismiss = () => void commands.dismissFileTransfer(transfer.id);

	if (transfer.status === 'uploading') {
		const route = transfer.isDirect ? ' on your network' : '';
		return (
			<TransferCard
				files={transfer.files}
				summary={
					<>
						{`Sending to ${recipients}${route}`}
						<ServerRouteNotes transfer={transfer} />
					</>
				}
			>
				<TransferProgress doneBytes={transfer.sentBytes} totalBytes={transfer.totalBytes} />
				<Button variant="outline" size="xs" className="self-end cursor-pointer" onClick={cancel}>
					Cancel
				</Button>
			</TransferCard>
		);
	}

	if (transfer.status === 'sent') {
		return (
			<TransferCard
				files={transfer.files}
				summary={
					<>
						{describeDeliveries(transfer, deviceName)}
						<ServerRouteNotes transfer={transfer} />
					</>
				}
				onDismiss={dismiss}
			>
				{waitingCount > 0 && (
					<Button variant="outline" size="xs" className="self-end cursor-pointer" onClick={cancel}>
						Take back
					</Button>
				)}
			</TransferCard>
		);
	}

	const summary =
		transfer.status === 'failed'
			? (transfer.error ?? "Couldn't send these files.")
			: 'You cancelled sending these files.';
	return <TransferCard files={transfer.files} summary={summary} onDismiss={dismiss} />;
}

function describeDeliveries(transfer: OutgoingTransfer, deviceName: (id: string) => string) {
	const namesWith = (outcome: 'received' | 'declined') =>
		transfer.deliveries
			.filter((delivery) => delivery.outcome === outcome)
			.map((delivery) => deviceName(delivery.deviceId));
	const answeredIds = new Set(transfer.deliveries.map((delivery) => delivery.deviceId));
	const waiting = transfer.toDeviceIds.filter((id) => !answeredIds.has(id)).map(deviceName);

	const parts = [
		namesWith('received').length > 0 && `Received by ${listDeviceNames(namesWith('received'))}`,
		namesWith('declined').length > 0 && `Declined by ${listDeviceNames(namesWith('declined'))}`,
		waiting.length > 0 && `Waiting for ${listDeviceNames(waiting)}`,
	];
	return parts.filter(Boolean).join('. ');
}
