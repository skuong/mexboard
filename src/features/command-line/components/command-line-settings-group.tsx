import { Terminal } from 'lucide-react';
import type { MxbLinkStatus } from '@/bindings';
import { Button } from '@/components/ui/button';
import { useMxbLink } from '@/features/command-line/hooks/use-mxb-link';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';

const STATUS_DESCRIPTIONS: Record<MxbLinkStatus, string> = {
	ready: 'Type mxb help in any terminal to see what it can do',
	notSetUp: 'Use Mexboard from any terminal. Your Mac asks for your password',
	otherProgram: 'Another program is already at /usr/local/bin/mxb',
	appNotInstalled: 'Move Mexboard to your Applications folder first, then open it from there',
};

/** Settings > General > Command line, on a Mac only. */
export function CommandLineSettingsGroup() {
	const { status, errorMessage, isChanging, addLink, removeLink } = useMxbLink();
	if (!status) return null;

	return (
		<SettingsGroup title="Command line">
			<SettingsRow
				icon={Terminal}
				label="mxb in your terminal"
				description={
					errorMessage ? (
						<span className="text-destructive">{errorMessage}</span>
					) : (
						STATUS_DESCRIPTIONS[status]
					)
				}
			>
				{status === 'notSetUp' && (
					<Button variant="outline" size="sm" disabled={isChanging} onClick={addLink}>
						Set up…
					</Button>
				)}
				{status === 'ready' && (
					<Button variant="outline" size="sm" disabled={isChanging} onClick={removeLink}>
						Remove…
					</Button>
				)}
			</SettingsRow>
		</SettingsGroup>
	);
}
