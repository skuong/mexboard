type ScenePoint = { x: number; y: number };

export const STAGE_VIEW_VARIABLES = {
	scale: '--stage-scale',
	left: '--stage-left',
	top: '--stage-top',
} as const;

const { scale, left, top } = STAGE_VIEW_VARIABLES;

export function laserTransform(point: ScenePoint): string {
	const x = `calc((${point.x}px - var(${left})) * var(${scale}))`;
	const y = `calc((${point.y}px - var(${top})) * var(${scale}))`;
	return `translate(${x}, ${y}) translate(-50%, -50%)`;
}
