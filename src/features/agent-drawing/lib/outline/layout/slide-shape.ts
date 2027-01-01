import type { SceneRect } from '@/features/presentation/model/deck';

export type SlidePoint = readonly [x: number, y: number];

export type ShapePaint = {
	fill?: string;
	stroke?: string;
	lineWidth?: number;
	isHatched?: boolean;
	isDrawnByHand?: boolean;
	opacity?: number;
};

export type SlideShape = ShapePaint &
	(
		| ({ kind: 'rectangle'; cornerRadius?: number } & SceneRect)
		| ({ kind: 'ellipse' } & SceneRect)
		| { kind: 'line'; points: readonly SlidePoint[]; isCurved?: boolean }
	);
