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
		<div className="flex flex-col gap-2 px-3 py-2.5">
			<div className="flex flex-col gap-0.5">
				<span className="text-sm">Security code</span>
				<span className="text-xs text-muted-foreground">{description}</span>
			</div>
			<div className="rounded-3xl bg-muted px-2.5 py-2 text-center font-mono text-sm tracking-wide">
				{code}
			</div>
		</div>
	);
}
