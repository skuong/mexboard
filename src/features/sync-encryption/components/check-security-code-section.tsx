import { useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { EncryptionSectionTitle } from '@/features/sync-encryption/components/encryption-section-title';
import { SecurityCode } from '@/features/sync-encryption/components/security-code';
import { toErrorMessage } from '@/features/sync-encryption/lib/to-error-message';

/**
 * Another device approved this computer. The key came through the server, so
 * it is only used once the user sees the same code on a device that already
 * had the key: a server that made up its own key would show a different one.
 */
export function CheckSecurityCodeSection({ securityCode }: { securityCode: string }) {
	const [problem, setProblem] = useState<string | null>(null);

	const confirm = async () => {
		const result = await commands.confirmApprovedSyncKey();
		setProblem(result.status === 'error' ? toErrorMessage(result.error) : null);
	};

	return (
		<div className="flex flex-col">
			<EncryptionSectionTitle />
			<p className="pt-1 pb-1 text-[11px] leading-4 text-muted-foreground">
				This computer was approved. Before clips sync, open encryption settings on the device that
				approved it and check that it shows this same code.
			</p>
			<SecurityCode code={securityCode} description="Compare it with your other device." />
			<div className="flex gap-2 pt-2">
				<Button className="cursor-pointer" onClick={() => void confirm()}>
					Codes match
				</Button>
				<Button
					variant="outline"
					className="cursor-pointer"
					onClick={() => void commands.rejectApprovedSyncKey()}
				>
					They're different
				</Button>
			</div>
			{problem && <p className="pt-2 text-xs text-destructive">{problem}</p>}
		</div>
	);
}
