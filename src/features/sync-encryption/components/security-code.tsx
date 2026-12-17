const SAME_ON_ALL_DEVICES =
	'The same on all your devices. If one shows a different code, reset the key.';

/** The key's security code. Every device with the same key shows the same code. */
export function SecurityCode({
	code,
	description = SAME_ON_ALL_DEVICES,
}: {
	code: string;
	description?: string;
}) {
	return (
		<div className="py-2">
			<div className="text-[13px] font-medium">Security code</div>
			<div className="mb-1.5 text-[11px] text-muted-foreground">{description}</div>
			<div className="rounded-4xl bg-muted px-2.5 py-2 text-center font-mono text-[13px] tracking-wide">
				{code}
			</div>
		</div>
	);
}
