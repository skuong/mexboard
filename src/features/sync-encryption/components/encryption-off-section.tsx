import { useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { StatusBadge } from '@/features/sync-encryption/components/status-badge';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { toErrorMessage } from '@/features/sync-encryption/lib/to-error-message';

/** Shown after the user turned encryption off. Turning it on makes a fresh key. */
export function EncryptionOffSection() {
	const server = useSyncServer();
	const [isWorking, setIsWorking] = useState(false);
	const [problem, setProblem] = useState<string | null>(null);

	const turnOn = async () => {
		if (!server) return;
		setIsWorking(true);
		const result = await commands.resetSyncKey(server);
		setProblem(result.status === 'error' ? toErrorMessage(result.error) : null);
		setIsWorking(false);
	};

	return (
		<>
			<SettingsGroup>
				<SettingsRow label="Status" description="The Mexboard server can read clips you send">
					<StatusBadge tone="off">Off</StatusBadge>
				</SettingsRow>
			</SettingsGroup>
			<Button
				className="self-start cursor-pointer"
				disabled={isWorking}
				onClick={() => void turnOn()}
			>
				Turn on
			</Button>
			{problem && <p className="px-1 text-xs text-destructive">{problem}</p>}
		</>
	);
}
