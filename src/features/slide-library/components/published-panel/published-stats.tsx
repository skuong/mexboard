import { usePanelPublication } from '../../hooks/use-panel-publication';

/** Views, copies and the version people see now. */
export function PublishedStats() {
	const { deck } = usePanelPublication();
	if (!deck) return null;
	const stats = [
		{ label: 'Views', value: deck.viewCount.toLocaleString() },
		{ label: 'Copies', value: deck.allowCopy ? deck.copyCount.toLocaleString() : 'Off' },
		{ label: 'Version', value: String(deck.currentVersion ?? '–') },
	];

	return (
		<dl className="grid grid-cols-3 gap-2">
			{stats.map((stat) => (
				<div key={stat.label} className="rounded-lg border p-2">
					<dt className="text-xs text-muted-foreground">{stat.label}</dt>
					<dd className="text-lg font-semibold tabular-nums">{stat.value}</dd>
				</div>
			))}
		</dl>
	);
}
