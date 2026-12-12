import type { ThesvgIcon } from '@/bindings';
import { useIconTheme } from '@/features/icons/hooks/use-icon-theme';
import { getThemeVariant, isDrawnOnlyIn } from '@/features/icons/thesvg/thesvg-backdrop';
import { toSvgDataUri, useThesvgSvg } from '@/features/icons/thesvg/use-thesvg-svg';
import { cn } from '@/utils/cn';

/**
 * A logo on a tile of the current theme. It uses the version theSVG made for
 * that background when there is one. A logo drawn only in black (or only in
 * white) would vanish on a dark (or light) tile, so its shape is drawn in the
 * theme's text colour instead.
 */
export function ThesvgTileLogo({ icon, className }: { icon: ThesvgIcon; className?: string }) {
	const theme = useIconTheme();
	const variant = getThemeVariant(icon.variants, theme);
	const { data: svg } = useThesvgSvg(icon.slug, variant);

	if (!svg) return <span className={cn('rounded-md bg-foreground/5', className)} />;

	const src = toSvgDataUri(svg);
	if (variant === 'default' && isDrawnOnlyIn(svg, theme)) {
		return (
			<span
				className={cn('bg-foreground', className)}
				style={{
					maskImage: `url("${src}")`,
					maskSize: 'contain',
					maskRepeat: 'no-repeat',
					maskPosition: 'center',
				}}
			/>
		);
	}

	return (
		<img
			src={src}
			alt=""
			draggable={false}
			decoding="async"
			className={cn('object-contain', className)}
		/>
	);
}
