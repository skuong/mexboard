import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { authClient } from '@/features/auth/lib/better-auth-client';
import { useSyncConnectionStore } from '@/features/sync/stores/sync-connection-store';

export function ConnectToServerButton() {
	const { data: session } = authClient.useSession();
	const { isConnected, isConnecting, connect, disconnect, refresh } = useSyncConnectionStore();

	useEffect(() => {
		void refresh();
	}, [refresh]);

	if (!session) return null;

	if (isConnected) return <Button onClick={() => void disconnect()}>Disconnect</Button>;

	return (
		<Button disabled={isConnecting} onClick={() => void connect(session.session.token)}>
			Connect
		</Button>
	);
}
