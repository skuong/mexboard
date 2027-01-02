import { RefreshCw, Zap } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useCustomerState } from '@/features/subscription/hooks/use-customer-state';
import { describePlan } from '@/features/subscription/lib/describe-plan';
import { CopyReceivedClipsRow } from '@/features/sync/components/copy-received-clips-row';
import { useSyncConnectionStatus } from '@/features/sync/hooks/use-sync-connection-status';
import { describeConnectionStatus } from '@/features/sync/lib/describe-connection-status';
import { isSyncOn } from '@/features/sync/lib/is-sync-on';
import { startSync, stopSync } from '@/features/sync/lib/start-and-stop-sync';
import { forgetSyncTurnedOff, rememberSyncTurnedOff } from '@/features/sync/lib/sync-turned-off';
import { useAutoConnectSettingStore } from '@/features/sync/stores/auto-connect-setting-store';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';

const NO_PLAN = "Your account has no plan yet, so sync can't start.";

export function SyncSettingsGroup() {
	const server = useSyncServer();
	const connectionStatus = useSyncConnectionStatus();
	const isOn = isSyncOn(connectionStatus);
	const { connectAutomatically, setConnectAutomatically } = useAutoConnectSettingStore();
	const { data: customerState, isSuccess } = useCustomerState();
	const needsPlan = isSuccess && describePlan(customerState) === 'none' && !isOn;

	const turnSyncOn = () => {
		if (!server) return;
		forgetSyncTurnedOff();
		void startSync(server);
	};

	const turnSyncOff = () => {
		rememberSyncTurnedOff();
		void stopSync();
	};

	return (
		<SettingsGroup title="Sync">
			<SettingsRow
				icon={RefreshCw}
				label="Sync clips"
				description={needsPlan ? NO_PLAN : describeConnectionStatus(connectionStatus)}
			>
				<Switch
					checked={isOn}
					disabled={!server || needsPlan}
					onCheckedChange={(shouldBeOn) => (shouldBeOn ? turnSyncOn() : turnSyncOff())}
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
