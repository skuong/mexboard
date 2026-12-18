import { IncomingTransferCard } from '@/features/file-transfers/components/incoming-transfer-card';
import { OutgoingTransferCard } from '@/features/file-transfers/components/outgoing-transfer-card';
import { useFileTransfersStore } from '@/features/file-transfers/stores/file-transfers-store';

/** Files being sent or received, above the clipboard list. Hidden when there are none. */
export function FileTransfersSection() {
	const { outgoing, incoming } = useFileTransfersStore();
	if (outgoing.length === 0 && incoming.length === 0) return null;

	return (
		<section aria-label="Files" className="flex flex-col gap-2 px-3 pb-2">
			{incoming.map((transfer) => (
				<IncomingTransferCard key={transfer.id} transfer={transfer} />
			))}
			{outgoing.map((transfer) => (
				<OutgoingTransferCard key={transfer.id} transfer={transfer} />
			))}
		</section>
	);
}
