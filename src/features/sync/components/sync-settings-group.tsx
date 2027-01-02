import { RefreshCw, Zap } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useCustomerState } from '@/features/subscription/hooks/use-customer-state';
import { describePlan } from '@/features/subscription/lib/describe-plan';
import { CopyReceivedClipsRow } from '@/features/sync/components/copy-received-clips-row';
import { useSyncConnectionStatus } from '@/features/sync/hooks/use-sync-connection-status';
import { describeConnection, isSyncOn } from '@/features/sync/lib/describe-connection';
import { startSync, stopSync } from '@/features/sync/lib/start-and-stop-sync';
import { forgetSyncTurnedOff, rememberSyncTurnedOff } from '@/features/sync/lib/sync-turned-off';
import { useAutoConnectSettingStore } from '@/features/sync/stores/auto-connect-setting-store';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';

const NO_PLAN = "Your account has no plan yet, so sync can't start.";

export function SyncSettingsGroup() {
	const server = useSyncServer();
	const status = useSyncConnectionStatus();
	const { connectAutomatically, setConnectAutomatically } = useAutoConnectSettingStore();
	const { data: customerState, isSuccess } = useCustomerState();
	const hasNoPlan = isSuccess && describePlan(customerState) === 'none' && !isSyncOn(status);

	const setSyncOn = (isOn: boolean) => {
		if (!isOn) {
			rememberSyncTurnedOff();
			return void stopSync();
		}
		forgetSyncTurnedOff();
		if (server) void startSync(server);
	};

	return (
		<SettingsGroup title="Sync">
			<SettingsRow
				icon={RefreshCw}
				label="Sync clips"
				description={hasNoPlan ? NO_PLAN : describeConnection(status)}
			>
				<Switch
					checked={isSyncOn(status)}
					disabled={!server || hasNoPlan}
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
