import { Badge } from '@/components/ui/badge';

export function CoveredNames({ names }: { names: string[] }) {
	return (
		<section className="flex min-h-0 shrink-0 flex-col gap-1.5">
			<h3 className="text-xs font-medium text-muted-foreground">{`Covers ${names.length}`}</h3>
			<ul className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
				{names.map((name) => (
					<li key={name}>
						<Badge variant="outline">{name}</Badge>
					</li>
				))}
			</ul>
		</section>
	);
}
