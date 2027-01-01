import { describe, expect, it } from 'vitest';
import { clicksPerItem } from './slide-clicks';

describe('clicksPerItem', () => {
	it('shows everything of one item on the same click', () => {
		const clickToShow = clicksPerItem();
		const [title, text, next] = [{ item: 0 }, { item: 0 }, { item: 1 }].map(clickToShow);
		expect(title?.id).toBe(text?.id);
		expect(next?.id).not.toBe(title?.id);
		expect(title).toMatchObject({ trigger: 'click', effect: 'fade' });
	});

	it('draws a line first, and shows its words on the same click when it is mostly drawn', () => {
		const clickToShow = clicksPerItem();
		const line = clickToShow({ item: 0, effect: 'sketchIn' });
		const words = clickToShow({ item: 0, isAfterShape: true });
		expect(line?.trigger).toBe('click');
		expect(words?.trigger).toBe('withPrevious');
		expect(words?.order).toBeGreaterThan(line?.order ?? 0);
		expect(words?.delayMs).toBeGreaterThan((line?.durationMs ?? 0) / 2);
		expect(words?.delayMs).toBeLessThan(line?.durationMs ?? 0);
	});

	it('leaves what belongs to no item on the slide from the start', () => {
		expect(clicksPerItem()({})).toBeNull();
	});
});
