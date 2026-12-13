import { useEffect, useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { authClient } from '@/features/auth/lib/better-auth-client';
import { getSyncServer } from '@/features/sync-encryption/lib/sync-server';

export function ConnectToServerButton() {
	const { data: session } = authClient.useSession();

	const [isConnecting, setIsConnecting] = useState(false);
	const [isConnected, setIsConnected] = useState(false);

	useEffect(() => {
		let cancelled = false;
		async function checkConnection() {
			const result = await commands.isWebsocketConnected();
			if (!cancelled) {
				setIsConnected(result.status === 'ok' && result.data);
			}
		}

		checkConnection();

		return () => {
			cancelled = true;
		};
	}, []);

	const handleConnectWebsocket = async () => {
		setIsConnecting(true);

		const sessionToken = session?.session.token ?? '';
		// Turns encryption on for a first-time user before anything is synced.
		const encryption = await commands.prepareSyncEncryption(getSyncServer(sessionToken));
		if (encryption.status === 'error') {
			console.error('Could not prepare end-to-end encryption:', encryption.error);
		}
		const result = await commands.connectWebsocket(
			import.meta.env.VITE_WEBSOCKET_BASE_URL,
			sessionToken,
		);
		if (result.status === 'ok') {
			setIsConnected(true);
		} else {
			setIsConnected(false);
		}
		setIsConnecting(false);
	};

	const handleDisconnectWebsocket = async () => {
		const result = await commands.disconnectWebsocket();
		if (result.status === 'ok') {
			setIsConnected(false);
		}
	};

	if (!session) return null;

	return (
		<div className="flex flex-col gap-2">
			{!isConnected && (
				<Button disabled={isConnecting} onClick={handleConnectWebsocket}>
					Connect
				</Button>
			)}
			{isConnected && <Button onClick={handleDisconnectWebsocket}>Disconnect</Button>}
		</div>
	);
}
