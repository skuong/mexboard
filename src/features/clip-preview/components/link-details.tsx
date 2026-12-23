import type { LinkAnalysis } from '@/features/clip-preview/utils/link-analysis';

type LinkDetailsProps = { link: LinkAnalysis; showsSecrets: boolean };

/** The link split into its site, path and values, with secret-looking values hidden. */
export function LinkDetails({ link, showsSecrets }: LinkDetailsProps) {
	return (
		<dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-2 text-sm">
			<dt className="text-muted-foreground">Site</dt>
			<dd className="font-semibold break-all select-text">{link.site}</dd>
			<dt className="text-muted-foreground">Secure</dt>
			<dd>{link.isSecure ? 'Yes, https' : 'No, plain http'}</dd>
			{link.path !== '/' && (
				<>
					<dt className="text-muted-foreground">Path</dt>
					<dd className="font-mono text-xs leading-5 break-all select-text">{link.path}</dd>
				</>
			)}
			{link.values.map(({ name, value, isSecret }) => (
				<LinkValueRow
					key={`${name}=${value}`}
					name={name}
					value={value}
					isHidden={isSecret && !showsSecrets}
				/>
			))}
		</dl>
	);
}

function LinkValueRow({
	name,
	value,
	isHidden,
}: {
	name: string;
	value: string;
	isHidden: boolean;
}) {
	return (
		<>
			<dt className="truncate font-mono text-xs leading-5 text-muted-foreground">{name}</dt>
			<dd className="font-mono text-xs leading-5 break-all select-text">
				{isHidden ? (
					<span className="flex items-center gap-2 font-sans">
						<span className="rounded bg-muted px-1.5 text-muted-foreground">••••••••</span>
						<span className="text-xs text-muted-foreground">hidden, looks like a secret</span>
					</span>
				) : (
					value
				)}
			</dd>
		</>
	);
}
