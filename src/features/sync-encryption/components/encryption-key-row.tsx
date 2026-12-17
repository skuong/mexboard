const SAME_ON_ALL_DEVICES = 'The same on all your devices. If one shows a different key, reset it.';

/**
 * Shows the short code made from the key's id, labelled "Encryption key".
 * Every device with the same key shows the same code; the key itself never shows.
 */
export function EncryptionKeyRow({
	code,
	description = SAME_ON_ALL_DEVICES,
}: {
	code: string;
	description?: string;
}) {
	return (
		<div className="flex flex-col gap-2 px-3 py-2.5">
			<div className="flex flex-col gap-0.5">
				<span className="text-sm">Encryption key</span>
				<span className="text-xs text-muted-foreground">{description}</span>
			</div>
			<div className="rounded-3xl bg-muted px-2.5 py-2 text-center font-mono text-sm tracking-wide">
				{code}
			</div>
		</div>
	);
}
