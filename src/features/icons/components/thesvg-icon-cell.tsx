import type { ThesvgIcon } from '@/bindings';
import { IconCell } from '@/features/icons/components/icon-cell';
import { ThesvgIconMenu } from '@/features/icons/components/thesvg-icon-menu';
import { ThesvgTileLogo } from '@/features/icons/components/thesvg-tile-logo';

export const THESVG_TILE_HEIGHT = 66;
const NAME_GAP = 6;
const NAME_HEIGHT = 16;
export const THESVG_CARD_HEIGHT = THESVG_TILE_HEIGHT + NAME_GAP + NAME_HEIGHT;

/** A logo tile with the brand's name under it. */
export function ThesvgIconCell({ icon }: { icon: ThesvgIcon }) {
	return (
		<div className="flex size-full flex-col" style={{ gap: NAME_GAP }}>
			<div style={{ height: THESVG_TILE_HEIGHT }}>
				<IconCell
					provider="thesvg"
					iconName={icon.slug}
					label={icon.title}
					menuItems={<ThesvgIconMenu icon={icon} />}
				>
					<ThesvgTileLogo icon={icon} className="size-7.5" />
				</IconCell>
			</div>
			<span
				className="truncate text-center text-[11.5px] text-muted-foreground"
				style={{ height: NAME_HEIGHT }}
			>
				{icon.title}
			</span>
		</div>
	);
}
