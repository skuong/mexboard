import type { OutgoingTransfer } from '@/bindings';
import { useDeviceName } from '@/features/file-transfers/hooks/use-receiving-devices';
import { explainServerRoute } from '@/features/file-transfers/lib/explain-server-route';

export function ServerRouteNotes({ transfer }: { transfer: OutgoingTransfer }) {
	const deviceName = useDeviceName();
	if (transfer.isDirect) return null;
	return transfer.directFailures.map(({ deviceId, problem }) => (
		<span key={deviceId} className="block text-foreground">
			{explainServerRoute(problem, deviceName(deviceId), transfer.status === 'sent')}
		</span>
	));
}
