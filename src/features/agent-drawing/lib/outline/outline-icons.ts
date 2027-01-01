import type { OutlineSlide_Serialize } from '@/bindings';

export function iconNamesOn({
	icon,
	bullets = [],
	cards = [],
	shapes = [],
}: OutlineSlide_Serialize): string[] {
	const bulletIcons = bullets.map((bullet) => (typeof bullet === 'string' ? null : bullet.icon));
	const cardIcons = cards.map((card) => card.icon);
	const shapeIcons = shapes.map((shape) => shape.icon);
	return [icon, ...bulletIcons, ...cardIcons, ...shapeIcons].flatMap((name) => name ?? []);
}
