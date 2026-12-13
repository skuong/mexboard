/** A 6-digit pairing code, drawn as two groups of three so it's easy to compare. */
export function PairingCode({ code }: { code: string }) {
	const digits = code.split('');
	return (
		<div role="img" aria-label={`Code ${digits.join(' ')}`} className="flex justify-center gap-1.5">
			{digits.map((digit, index) => (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: digits repeat and never reorder
					key={index}
					className={`flex h-11 w-9 items-center justify-center rounded-4xl border border-input bg-input/30 font-mono text-xl font-medium ${index === 3 ? 'ml-1.5' : ''}`}
				>
					{digit}
				</span>
			))}
		</div>
	);
}
