import { openUrl } from '@tauri-apps/plugin-opener';
import type { ThesvgIcon } from '@/bindings';
import {
	ContextMenuGroup,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
} from '@/components/ui/context-menu';
import { IconCell } from '@/features/icons/components/icon-cell';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { getThesvgIconUrl, getVariantLabel } from '@/features/icons/thesvg/thesvg-icon-url';
import { describeThesvgLicense } from '@/features/icons/thesvg/thesvg-license';
import { fetchThesvgIconSvg } from '@/features/icons/thesvg/use-thesvg-icons';
import { copyToClipboard, pasteIntoPreviousApp } from '@/features/icons/utils/icon-clipboard';
import { svgToJsx } from '@/features/icons/utils/svg-to-jsx';

const DEFAULT_VARIANT = 'default';

export function ThesvgIconCell({ icon }: { icon: ThesvgIcon }) {
	const addRecentIcon = useRecentIconsStore((state) => state.addRecentIcon);
	const otherVariants = icon.variants.filter((variant) => variant !== DEFAULT_VARIANT);

	const copyVariant = async (variant: string, format: 'svg' | 'jsx') => {
		try {
			const svg = await fetchThesvgIconSvg(icon.slug, variant);
			if (await copyToClipboard(format === 'jsx' ? svgToJsx(svg) : svg)) {
				addRecentIcon('thesvg', icon.slug);
			}
		} catch (error) {
			console.error(`Couldn't copy the ${icon.title} logo`, error);
		}
	};

	return (
		<IconCell
			name={icon.title}
			className="bg-white hover:bg-neutral-100 dark:bg-neutral-200 dark:hover:bg-neutral-300"
			onPaste={async () => {
				try {
					const svg = await fetchThesvgIconSvg(icon.slug, DEFAULT_VARIANT);
					const wasPasted = await pasteIntoPreviousApp(svg);
					if (wasPasted) addRecentIcon('thesvg', icon.slug);
					return wasPasted;
				} catch (error) {
					console.error(`Couldn't paste the ${icon.title} logo`, error);
					return false;
				}
			}}
			menuItems={
				<>
					<ContextMenuGroup>
						<ContextMenuItem onClick={() => copyVariant(DEFAULT_VARIANT, 'svg')}>
							Copy SVG
						</ContextMenuItem>
						<ContextMenuItem onClick={() => copyVariant(DEFAULT_VARIANT, 'jsx')}>
							Copy JSX
						</ContextMenuItem>
						{otherVariants.length > 0 && (
							<ContextMenuSub>
								<ContextMenuSubTrigger>Copy another version</ContextMenuSubTrigger>
								<ContextMenuSubContent>
									{otherVariants.map((variant) => (
										<ContextMenuItem key={variant} onClick={() => copyVariant(variant, 'svg')}>
											{getVariantLabel(variant)} SVG
										</ContextMenuItem>
									))}
								</ContextMenuSubContent>
							</ContextMenuSub>
						)}
						<ContextMenuItem onClick={() => copyToClipboard(icon.slug)}>Copy name</ContextMenuItem>
					</ContextMenuGroup>

					<ContextMenuSeparator />

					<ContextMenuGroup>
						<ContextMenuLabel className="max-w-56 whitespace-normal text-xs">
							License: {describeThesvgLicense(icon.license)}
						</ContextMenuLabel>
						{icon.guidelinesUrl && (
							<ContextMenuItem onClick={() => icon.guidelinesUrl && openUrl(icon.guidelinesUrl)}>
								Open brand guidelines
							</ContextMenuItem>
						)}
					</ContextMenuGroup>
				</>
			}
		>
			<img
				src={getThesvgIconUrl(icon.slug, DEFAULT_VARIANT)}
				alt=""
				loading="lazy"
				decoding="async"
				draggable={false}
				className="size-3/5 object-contain"
			/>
		</IconCell>
	);
}
