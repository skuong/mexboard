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
