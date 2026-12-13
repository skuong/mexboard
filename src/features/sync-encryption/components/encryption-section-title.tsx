import { ShieldCheck } from 'lucide-react';

export function EncryptionSectionTitle() {
	return (
		<div className="flex items-center gap-1.5 text-[13px] font-medium">
			<ShieldCheck className="size-3.5" />
			End-to-end encryption
		</div>
	);
}
