import { getVariantBackdrop } from '@/features/icons/thesvg/thesvg-backdrop';
import { toSvgDataUri, useThesvgSvg } from '@/features/icons/thesvg/use-thesvg-svg';
import { cn } from '@/utils/cn';

const BACKDROP_CLASSES = {
	dark: 'bg-neutral-900 ring-white/10',
	light: 'bg-neutral-100 ring-black/5',
	theme: 'bg-muted/50 ring-border',
};

type ThesvgVariantImageProps = {
	slug: string;
	variant: string;
	/** Size and shape of the backdrop. */
	className?: string;
	imageClassName?: string;
};

/** One logo version exactly as it will be pasted, on a background it reads well on. */
export function ThesvgVariantImage({
	slug,
	variant,
	className,
	imageClassName,
}: ThesvgVariantImageProps) {
	const { data: svg } = useThesvgSvg(slug, variant);
	const backdrop = getVariantBackdrop(variant, svg);

	return (
		<div
			className={cn(
				'flex items-center justify-center ring-1',
				BACKDROP_CLASSES[backdrop],
				className,
			)}
		>
			{svg && (
				<img
					src={toSvgDataUri(svg)}
					alt=""
					draggable={false}
					className={cn('object-contain', imageClassName)}
				/>
			)}
		</div>
	);
}
