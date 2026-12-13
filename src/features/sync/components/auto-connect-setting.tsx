import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAutoConnectSettingStore } from '@/features/sync/stores/auto-connect-setting-store';

export function AutoConnectSetting() {
	const { connectAutomatically, setConnectAutomatically } = useAutoConnectSettingStore();

	return (
		<div className="flex items-center justify-between gap-4">
			<Label htmlFor="sync-connect-automatically" className="block space-y-1 cursor-pointer">
				<div>Connect automatically</div>
				<div className="text-muted-foreground text-xs">
					Start syncing when you open Mexboard signed in
				</div>
			</Label>

			<Switch
				checked={connectAutomatically}
				id="sync-connect-automatically"
				onCheckedChange={setConnectAutomatically}
				className="cursor-pointer"
			/>
		</div>
	);
}
