import { ClipboardCopy } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';
import { copyReceivedClipsSetting } from '@/features/sync/settings/copy-received-clips-setting';

const LABEL = 'Copy clips from your other devices';

export function CopyReceivedClipsRow() {
	const { value: copiesReceivedClips, setValue: setCopiesReceivedClips } =
		useStoredSetting(copyReceivedClipsSetting);

	return (
		<SettingsRow
			icon={ClipboardCopy}
			label={LABEL}
			description="Ready to paste here as soon as they arrive"
		>
			<Switch
				checked={copiesReceivedClips ?? copyReceivedClipsSetting.defaultValue}
				onCheckedChange={setCopiesReceivedClips}
				aria-label={LABEL}
				className="cursor-pointer"
			/>
		</SettingsRow>
	);
}
