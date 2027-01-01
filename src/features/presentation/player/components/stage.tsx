import { cn } from 'cn';
import { useMemo, useRef } from 'react';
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
	animated?: boolean;
	pointsLaser?: boolean;
	slideOnly?: boolean;
	takesPresenterTools?: boolean;
	framed?: boolean;
	className?: string;
};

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
	const laserOverlay = useRef<HTMLDivElement>(null);
	const blackCover = useRef<HTMLDivElement>(null);
	const camera = useCamera({ viewport, screen, world, laserOverlay, blackCover });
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
	const colorFilter = show.theme === 'dark' ? DARK_THEME_FILTER : undefined;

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
			>
				<div
					className="absolute inset-0 overflow-hidden"
					style={{ background: show.background, filter: colorFilter }}
				>
					<div
						ref={world}
						className={cn(
							'absolute top-0 left-0 origin-top-left',
							animated && 'will-change-transform',
						)}
					>
						<StageLayers layers={layers} />
						{animated && <InkLayer />}
					</div>
				</div>
				{animated && (
					<div ref={laserOverlay} className="pointer-events-none absolute inset-0">
						<LaserTrail colorFilter={colorFilter} />
						<LaserDot colorFilter={colorFilter} />
					</div>
				)}
				{animated && (
					<div
						ref={blackCover}
						className="pointer-events-none absolute inset-0 bg-black opacity-0 will-change-[opacity]"
					/>
				)}
			</div>
		</div>
	);
}
