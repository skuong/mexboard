import type { OutlineBullet, OutlineSlide_Serialize } from '@/bindings';
import { countWords } from '@/features/presentation/notes/lib/speaking-time';

export const bulletText = (bullet: OutlineBullet) =>
	typeof bullet === 'string' ? bullet : bullet.text;

export function textsUnderTitle({
	subtitle,
	bullets = [],
	cards = [],
	number,
	compare,
	steps = [],
}: OutlineSlide_Serialize): string[] {
	const cardTexts = cards.flatMap(({ title, text }) => [title, text]);
	const numberTexts = number ? [number.value, number.label, number.detail] : [];
	const sides = compare?.sides ?? [];
	const sideTexts = sides.flatMap(({ title, value, points = [] }) => [title, value, ...points]);
	const stepTexts = steps.flatMap(({ title, text }) => [title, text]);
	const texts = [
		subtitle,
		...bullets.map(bulletText),
		...cardTexts,
		...numberTexts,
		...sideTexts,
		...stepTexts,
	];
	return texts.flatMap((text) => text || []);
}

export const countWordsUnderTitle = (slide: OutlineSlide_Serialize) =>
	textsUnderTitle(slide).reduce((words, text) => words + countWords(text), 0);
