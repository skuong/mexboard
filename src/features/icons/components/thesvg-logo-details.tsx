import type { ThesvgIcon } from '@/bindings';
import { ThesvgVariantImage } from '@/features/icons/components/thesvg-variant-image';
import { getThesvgLicenseKind } from '@/features/icons/thesvg/thesvg-license';
import { cn } from '@/utils/cn';

const LICENSE_CHIPS = {
	open: {
		label: 'Free to use',
		className: 'bg-green-600/10 text-green-700 dark:bg-green-400/10 dark:text-green-400',
	},
	'credit-required': {
		label: 'Credit required',
		className: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
	},
	restricted: { label: 'Brand use only', className: 'bg-muted text-muted-foreground' },
};

/** The top of a logo's sheet: the chosen version large, the brand's name and tags. */
export function ThesvgLogoDetails({ icon, variant }: { icon: ThesvgIcon; variant: string }) {
	const licenseChip = LICENSE_CHIPS[getThesvgLicenseKind(icon.license)];

	return (
		<div className="flex items-start gap-4">
			<ThesvgVariantImage
				slug={icon.slug}
				variant={variant}
				className="size-26 shrink-0 rounded-lg"
				imageClassName="size-14"
			/>
			<div className="min-w-0 flex-1 pt-0.5 pr-9">
				<h3 className="truncate text-lg font-semibold tracking-tight">{icon.title}</h3>
				<p className="mt-1 truncate font-mono text-xs text-muted-foreground">{icon.slug}</p>
				<div className="mt-2.5 flex flex-wrap gap-1.5">
					{icon.categories.slice(0, 3).map((category) => (
						<Chip key={category} className="bg-muted text-foreground">
							{category}
						</Chip>
					))}
					<Chip className={licenseChip.className}>{licenseChip.label}</Chip>
				</div>
			</div>
		</div>
	);
}

function Chip({ className, children }: { className: string; children: React.ReactNode }) {
	return (
		<span
			className={cn(
				'inline-flex h-5.5 items-center rounded px-2 text-[11px] font-medium',
				className,
			)}
		>
			{children}
		</span>
	);
}
