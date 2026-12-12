import { Cloud, Keyboard, Scale, Settings2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GeneralSettings } from '@/features/preferences/components/general-settings';
import { HotkeysSettings } from '@/features/preferences/components/hotkeys-settings';
import { IconCredits } from '@/features/preferences/components/icon-credits';
import { SyncCloudConnect } from '@/features/sync/components/sync-cloud-connect';

export function SettingsSheetBody() {
	return (
		<Tabs defaultValue="general" className="px-6 pb-6">
			<TabsList className="w-full mb-3">
				<TabsTrigger value="general" className="cursor-pointer">
					<Settings2 />
				</TabsTrigger>

				<TabsTrigger value="cloud" className="cursor-pointer">
					<Cloud />
				</TabsTrigger>

				<TabsTrigger value="keymap" className="cursor-pointer">
					<Keyboard />
				</TabsTrigger>

				<TabsTrigger value="credits" className="cursor-pointer" aria-label="Icon credits">
					<Scale />
				</TabsTrigger>
			</TabsList>

			<TabsContent value="general">
				<GeneralSettings />
			</TabsContent>

			<TabsContent value="cloud" keepMounted>
				<SyncCloudConnect />
			</TabsContent>

			<TabsContent value="keymap">
				<HotkeysSettings />
			</TabsContent>

			<TabsContent value="credits">
				<IconCredits />
			</TabsContent>
		</Tabs>
	);
}
