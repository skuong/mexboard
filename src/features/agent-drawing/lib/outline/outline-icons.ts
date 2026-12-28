import type { OutlineSlide_Serialize } from '@/bindings';

/** The names of the icons on the slide, in the order it shows them. */
export function iconNamesOn({ icon, bullets = [], cards = [] }: OutlineSlide_Serialize): string[] {
	const bulletIcons = bullets.map((bullet) => (typeof bullet === 'string' ? null : bullet.icon));
	const cardIcons = cards.map((card) => card.icon);
	return [icon, ...bulletIcons, ...cardIcons].flatMap((name) => name ?? []);
}
