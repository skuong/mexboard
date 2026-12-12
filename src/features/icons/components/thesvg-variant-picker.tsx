import type { ThesvgIcon } from '@/bindings';
import { ThesvgVariantImage } from '@/features/icons/components/thesvg-variant-image';
import { describeVariant } from '@/features/icons/thesvg/thesvg-icon-url';
import { cn } from '@/utils/cn';

type ThesvgVariantPickerProps = {
	icon: ThesvgIcon;
	value: string;
	onChange: (variant: string) => void;
};

/** The logo's versions (default, mono, wordmark…) as thumbnails to pick from. */
export function ThesvgVariantPicker({ icon, value, onChange }: ThesvgVariantPickerProps) {
	if (icon.variants.length < 2) return null;

	return (
		<div className="mt-4.5">
			<span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground/80">
				Version
			</span>
			<fieldset
				aria-label="Version"
				className="no-scrollbar min-w-0 -mx-1 mt-2 flex gap-2 overflow-x-auto px-1 py-0.5"
			>
				{icon.variants.map((variant) => (
					<button
						key={variant}
						type="button"
						aria-pressed={variant === value}
						onClick={() => onChange(variant)}
						className="group flex shrink-0 cursor-pointer flex-col items-center gap-1.5"
					>
						<ThesvgVariantImage
							slug={icon.slug}
							variant={variant}
							className={cn(
								'h-11 w-16 rounded-md',
								variant === value && 'ring-[1.5px] ring-foreground/60',
							)}
							imageClassName="max-h-5.5 max-w-11"
						/>
						<span
							className={cn(
								'text-[11px] text-muted-foreground group-hover:text-foreground',
								variant === value && 'font-semibold text-foreground',
							)}
						>
							{describeVariant(variant)}
						</span>
					</button>
				))}
			</fieldset>
		</div>
	);
}
