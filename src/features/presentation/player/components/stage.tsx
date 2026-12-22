import { useMemo, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { DeckPosition } from '../../model/deck-position';
import { useCamera } from '../hooks/use-camera';
import { useLaserPointer } from '../hooks/use-laser-pointer';
import { usePresenterTools } from '../hooks/use-presenter-tools';
import { useStagePlayback } from '../hooks/use-stage-playback';
import { useStageZoom } from '../hooks/use-stage-zoom';
import { DARK_THEME_FILTER } from '../lib/dark-theme-filter';
import type { PreparedShow } from '../lib/prepare-show';
import { InkLayer } from './ink-layer';
import { LaserDot } from './laser-dot';
import { LaserTrail } from './laser-trail';
import { StageLayers } from './stage-layers';

type StageProps = {
	show: PreparedShow;
	position: DeckPosition;
	/** False for previews: each position shows as it ends, with no motion. */
	animated?: boolean;
	/** True lets the mouse move the shared laser pointer while it is on. */
	pointsLaser?: boolean;
	/** True draws only the position's slide, which is lighter for small previews. */
	slideOnly?: boolean;
	/** True lets the presenter's pen and zoom tools act on this stage. */
	takesPresenterTools?: boolean;
	/** True outlines the slide, for a stage that sits on the app's background instead of black. */
	framed?: boolean;
	className?: string;
};

/** Plays the deck at a position, filling its box as far as the slide fits. */
export function Stage({
	show,
	position,
	animated = true,
	pointsLaser = false,
	slideOnly = false,
	takesPresenterTools = false,
	framed = false,
	className,
}: StageProps) {
	const viewport = useRef<HTMLDivElement>(null);
	const screen = useRef<HTMLDivElement>(null);
	const world = useRef<HTMLDivElement>(null);
	const camera = useCamera({ viewport, screen, world });
	useStagePlayback({
		world,
		camera,
		slides: show.slides,
		morphs: show.morphs,
		position,
		animated,
	});
	const slide = show.slides[position.slideIndex];
	const frameId = slide?.frameId;
	useStageZoom(camera, slide?.rect, animated);
	const tools = usePresenterTools(camera, slide?.rect, takesPresenterTools);
	const pointer = useLaserPointer(camera, pointsLaser && !tools.cursor);
	const layers = useMemo(
		() => (slideOnly ? show.layers.filter((layer) => layer.frameId === frameId) : show.layers),
		[show.layers, slideOnly, frameId],
	);

	return (
		<div
			ref={viewport}
			className={cn('relative overflow-hidden bg-black', className)}
			onPointerMove={pointer.onPointerMove}
			{...tools.handlers}
			style={{ cursor: tools.cursor ?? (pointer.hidesCursor ? 'none' : undefined) }}
		>
			<div
				ref={screen}
				className={cn(
					'absolute overflow-hidden',
					framed && 'rounded-md shadow-lg ring-1 ring-border',
				)}
				style={{
					background: show.background,
					filter: show.theme === 'dark' ? DARK_THEME_FILTER : undefined,
				}}
			>
				<div ref={world} className="absolute top-0 left-0 origin-top-left">
					<StageLayers layers={layers} />
					{animated && <InkLayer />}
					{animated && <LaserTrail />}
					{animated && <LaserDot />}
				</div>
			</div>
		</div>
	);
}
