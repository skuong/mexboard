import { TriangleAlert } from 'lucide-react';

export function MissingFontNote({ family }: { family: string }) {
	return (
		<div className="flex gap-2.5 border-b border-border bg-amber-500/10 px-3.5 py-3 text-xs">
			<TriangleAlert className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
			<div>
				<p className="font-semibold">{family}</p>
				<p>
					This font isn't on this computer. Its text shows in another font until you install it or
					pick one here.
				</p>
			</div>
		</div>
	);
}
