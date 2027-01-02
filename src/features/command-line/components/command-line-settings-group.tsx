import { AllowMxbRow } from '@/features/command-line/components/allow-mxb-row';
import { MxbLinkRow } from '@/features/command-line/components/mxb-link-row';
import { SettingsGroup } from '@/features/preferences/components/settings-group';

export function CommandLineSettingsGroup() {
	return (
		<SettingsGroup
			title="Command line"
			footer="mxb can't turn this on itself, but other programs could still open Mexboard's files without it."
		>
			<AllowMxbRow />
			<MxbLinkRow />
		</SettingsGroup>
	);
}
