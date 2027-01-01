import type { OutlineBullet, OutlineSlide_Serialize } from '@/bindings';
import { countWords } from '@/features/presentation/notes/lib/speaking-time';

export const bulletText = (bullet: OutlineBullet) =>
	typeof bullet === 'string' ? bullet : bullet.text;

export function textsUnderTitle({
	subtitle,
	bullets = [],
	cards = [],
}: OutlineSlide_Serialize): string[] {
	const cardTexts = cards.flatMap((card) => [card.title, card.text ?? '']);
	return [subtitle ?? '', ...bullets.map(bulletText), ...cardTexts].filter(Boolean);
}

export const countWordsUnderTitle = (slide: OutlineSlide_Serialize) =>
	textsUnderTitle(slide).reduce((words, text) => words + countWords(text), 0);
