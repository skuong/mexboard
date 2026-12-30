import { RefreshCw, Zap } from 'lucide-react';
import { useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { authClient } from '@/features/auth/lib/better-auth-client';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useCustomerState } from '@/features/subscription/hooks/use-customer-state';
import { describePlan } from '@/features/subscription/lib/describe-plan';
import { CopyReceivedClipsRow } from '@/features/sync/components/copy-received-clips-row';
import { forgetSyncTurnedOff, rememberSyncTurnedOff } from '@/features/sync/lib/sync-turned-off';
import { useAutoConnectSettingStore } from '@/features/sync/stores/auto-connect-setting-store';
import { useSyncConnectionStore } from '@/features/sync/stores/sync-connection-store';

const NO_PLAN = "Your account has no plan yet, so sync can't start.";

function describeConnection(isConnected: boolean, isConnecting: boolean): string {
	if (isConnecting) return 'Connecting…';
	return isConnected ? 'On. Clips you copy reach your other devices.' : 'Off';
}

export function SyncSettingsGroup() {
	const { data: session } = authClient.useSession();
	const { isConnected, isConnecting, connect, disconnect, refresh } = useSyncConnectionStore();
	const { connectAutomatically, setConnectAutomatically } = useAutoConnectSettingStore();
	const { data: customerState, isSuccess } = useCustomerState();
	// The server only syncs accounts with a plan. Every account gets the free one.
	const hasNoPlan = isSuccess && describePlan(customerState) === 'none' && !isConnected;

	useEffect(() => {
		void refresh();
	}, [refresh]);

	const setSyncOn = (isOn: boolean) => {
		if (!isOn) {
			rememberSyncTurnedOff();
			return void disconnect();
		}
		forgetSyncTurnedOff();
		if (session) void connect(session.session.token);
	};

	return (
		<SettingsGroup title="Sync">
			<SettingsRow
				icon={RefreshCw}
				label="Sync clips"
				description={hasNoPlan ? NO_PLAN : describeConnection(isConnected, isConnecting)}
			>
				<Switch
					checked={isConnected}
					disabled={isConnecting || !session || hasNoPlan}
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
			<CopyReceivedClipsRow />
		</SettingsGroup>
	);
}
