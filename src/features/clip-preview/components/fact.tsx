/** One fact in the pane's footer, with its number in bold: "**628** characters". */
export function Fact({ value, label }: { value: string | number; label: string }) {
	return (
		<span>
			<b className="font-semibold text-foreground">
				{typeof value === 'number' ? value.toLocaleString() : value}
			</b>{' '}
			{label}
		</span>
	);
}

/** A counted fact that says "1 line" but "2 lines". */
export function CountFact({ count, noun }: { count: number; noun: string }) {
	return <Fact value={count} label={count === 1 ? noun : `${noun}s`} />;
}
