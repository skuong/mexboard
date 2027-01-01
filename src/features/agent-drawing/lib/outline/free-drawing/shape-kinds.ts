import type { DrawnShape_Serialize, DrawnShapeKind, OutlineSlide_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';

export type BoxKind = Extract<DrawnShapeKind, 'rectangle' | 'ellipse' | 'diamond'>;

const BOX_KINDS: readonly string[] = ['rectangle', 'ellipse', 'diamond'];

export const isBoxKind = (kind: string): kind is BoxKind => BOX_KINDS.includes(kind);

export const placesOwnTitle = ({ shapes = [] }: OutlineSlide_Serialize) =>
	shapes.some(({ kind }) => kind === 'title');

export function areaOf({ kind, x, y, width, height }: DrawnShape_Serialize): SceneRect {
	const fullHeight = kind === 'icon' ? (height ?? width) : height;
	return { x: x ?? 0, y: y ?? 0, width: width ?? 0, height: fullHeight ?? 0 };
}
