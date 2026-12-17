import { RefreshCw, Zap } from 'lucide-react';
import { useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { authClient } from '@/features/auth/lib/better-auth-client';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useAutoConnectSettingStore } from '@/features/sync/stores/auto-connect-setting-store';
import { useSyncConnectionStore } from '@/features/sync/stores/sync-connection-store';

function describeConnection(isConnected: boolean, isConnecting: boolean): string {
	if (isConnecting) return 'Connecting…';
	return isConnected ? 'On. Clips you copy reach your other devices.' : 'Off';
}

/** Turns syncing on and off, and whether it starts when Mexboard opens. */
export function SyncSettingsGroup() {
	const { data: session } = authClient.useSession();
	const { isConnected, isConnecting, connect, disconnect, refresh } = useSyncConnectionStore();
	const { connectAutomatically, setConnectAutomatically } = useAutoConnectSettingStore();

	useEffect(() => {
		void refresh();
	}, [refresh]);

	const setSyncOn = (isOn: boolean) => {
		if (!isOn) return void disconnect();
		if (session) void connect(session.session.token);
	};

	return (
		<SettingsGroup title="Sync">
			<SettingsRow
				icon={RefreshCw}
				label="Sync clips"
				description={describeConnection(isConnected, isConnecting)}
			>
				<Switch
					checked={isConnected}
					disabled={isConnecting || !session}
					onCheckedChange={setSyncOn}
					aria-label="Sync clips"
					className="cursor-pointer"
				/>
			</SettingsRow>
			<SettingsRow icon={Zap} label="Connect when Mexboard opens">
				<Switch
					checked={connectAutomatically}
					onCheckedChange={setConnectAutomatically}
					aria-label="Connect when Mexboard opens"
					className="cursor-pointer"
				/>
			</SettingsRow>
		</SettingsGroup>
	);
}
