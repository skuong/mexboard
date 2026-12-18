import { useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { EncryptionKeyRow } from '@/features/sync-encryption/components/encryption-key-row';
import { toErrorMessage } from '@/features/sync-encryption/lib/to-error-message';

/**
 * Another device approved this computer. The key came through the server, so
 * it is only used once the user sees the same encryption key on a device that already
 * had the key: a server that made up its own key would show a different one.
 */
export function CheckEncryptionKeySection({ keyCode }: { keyCode: string }) {
	const [problem, setProblem] = useState<string | null>(null);

	const confirm = async () => {
		const result = await commands.confirmApprovedSyncKey();
		setProblem(result.status === 'error' ? toErrorMessage(result.error) : null);
	};

	return (
		<>
			<SettingsGroup footer="This computer was approved. Before clips sync, open encryption settings on the device that approved it and check that it shows this same encryption key.">
				<EncryptionKeyRow code={keyCode} description="Compare it with your other device." />
			</SettingsGroup>
			<div className="flex gap-2">
				<Button className="cursor-pointer" onClick={() => void confirm()}>
					Keys match
				</Button>
				<Button
					variant="outline"
					className="cursor-pointer"
					onClick={() => void commands.rejectApprovedSyncKey()}
				>
					They're different
				</Button>
			</div>
			{problem && <p className="px-1 text-xs text-destructive">{problem}</p>}
		</>
	);
}
