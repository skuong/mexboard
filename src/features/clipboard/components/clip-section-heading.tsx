/** Names the clips below it in the list, such as "Pinned". */
export function ClipSectionHeading({ title }: { title: string }) {
	return (
		<li className="col-span-full list-none pt-1 text-xs font-medium text-muted-foreground">
			<h2>{title}</h2>
		</li>
	);
}
