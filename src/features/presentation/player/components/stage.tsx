import { useMemo, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { DeckPosition } from '../../model/deck-position';
import { useCamera } from '../hooks/use-camera';
import { useLaserPointer } from '../hooks/use-laser-pointer';
import { useStagePlayback } from '../hooks/use-stage-playback';
import type { PreparedShow } from '../lib/prepare-show';
import { LaserDot } from './laser-dot';
import { StageLayers } from './stage-layers';

/** The colour filter Excalidraw uses for its dark theme, put on the whole slide at once. */
const DARK_THEME_FILTER = 'invert(93%) hue-rotate(180deg)';

type StageProps = {
	show: PreparedShow;
	position: DeckPosition;
	/** False for previews: each position shows as it ends, with no motion. */
	animated?: boolean;
	/** True lets the mouse move the shared laser pointer while it is on. */
	pointsLaser?: boolean;
	/** True draws only the position's slide, which is lighter for small previews. */
	slideOnly?: boolean;
	className?: string;
};

/** Plays the deck at a position, filling its box as far as the slide fits. */
export function Stage({
	show,
	position,
	animated = true,
	pointsLaser = false,
	slideOnly = false,
	className,
}: StageProps) {
	const viewport = useRef<HTMLDivElement>(null);
	const screen = useRef<HTMLDivElement>(null);
	const world = useRef<HTMLDivElement>(null);
	const camera = useCamera({ viewport, screen, world });
	useStagePlayback({ world, camera, slides: show.slides, position, animated });
	const pointer = useLaserPointer(camera, pointsLaser);
	const frameId = show.slides[position.slideIndex]?.frameId;
	const layers = useMemo(
		() => (slideOnly ? show.layers.filter((layer) => layer.frameId === frameId) : show.layers),
		[show.layers, slideOnly, frameId],
	);

	return (
		<div
			ref={viewport}
			className={cn('relative overflow-hidden bg-black', className)}
			onPointerMove={pointer.onPointerMove}
			style={{ cursor: pointer.hidesCursor ? 'none' : undefined }}
		>
			<div
				ref={screen}
				className="absolute overflow-hidden"
				style={{
					background: show.background,
					filter: show.theme === 'dark' ? DARK_THEME_FILTER : undefined,
				}}
			>
				<div ref={world} className="absolute top-0 left-0 origin-top-left">
					<StageLayers layers={layers} />
					{animated && <LaserDot />}
				</div>
			</div>
		</div>
	);
}
