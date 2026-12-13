import { useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { SettingRow } from '@/features/preferences/setting-row';
import { EncryptionSectionTitle } from '@/features/sync-encryption/components/encryption-section-title';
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
		<div className="flex flex-col">
			<EncryptionSectionTitle />
			<SettingRow label="Status" description="The Mexboard server can read clips you send">
				<StatusBadge tone="off">Off</StatusBadge>
			</SettingRow>
			<div className="pt-2">
				<Button className="cursor-pointer" disabled={isWorking} onClick={() => void turnOn()}>
					Turn on
				</Button>
			</div>
			{problem && <p className="pt-2 text-xs text-destructive">{problem}</p>}
		</div>
	);
}
