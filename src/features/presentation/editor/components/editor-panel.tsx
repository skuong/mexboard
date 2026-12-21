/** A boxed part of the Animate tab with a title. */
export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<section className="flex flex-col gap-3 rounded-xl border border-border p-3">
			<h3 className="text-sm font-medium">{title}</h3>
			{children}
		</section>
	);
}

/** A dashed note that says what to do next. */
export function Hint({ children }: { children: React.ReactNode }) {
	return (
		<p className="rounded-xl border border-dashed border-border p-3 text-sm text-muted-foreground">
			{children}
		</p>
	);
}
