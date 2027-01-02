import { SquareTerminal } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useMxbAccess } from '@/features/command-line/hooks/use-mxb-access';
import { SettingsRow } from '@/features/preferences/components/settings-row';

const LABEL = 'Allow the mxb command';

export function AllowMxbRow() {
	const { isMxbAllowed, allowMxb } = useMxbAccess();

	return (
		<SettingsRow
			icon={SquareTerminal}
			label={LABEL}
			description={
				isMxbAllowed
					? 'Any program on this computer can read and change your clips and settings with it'
					: 'Off. Programs and agents can read its help, and nothing else'
			}
		>
			<Switch
				checked={isMxbAllowed}
				onCheckedChange={allowMxb}
				aria-label={LABEL}
				className="cursor-pointer"
			/>
		</SettingsRow>
	);
}
