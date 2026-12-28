import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { describe, expect, it } from 'vitest';
import type { OutlinePart } from '../outline/outline-part';
import { describeCards } from './describe-cards';

const piece = (part: Omit<OutlinePart, 'slideKey'>, text = '') => ({
	element: { type: text ? 'text' : 'line', text, originalText: text } as ExcalidrawElement,
	part: { slideKey: 'plan', ...part },
});

describe('describeCards', () => {
	it('puts each card back together from its pieces', () => {
		const pieces = [
			piece({ role: 'title' }, 'The plan'),
			piece({ role: 'cardTitle', item: 0 }, 'Speed'),
			piece({ role: 'cardText', item: 0 }, 'Builds under\nten minutes'),
			piece({ role: 'cardTitle', item: 1 }, 'Safety'),
			piece({ role: 'icon', item: 0, icon: 'lucide:gauge' }),
			piece({ role: 'icon', item: 0, icon: 'lucide:gauge' }),
		];
		expect(describeCards(pieces)).toEqual([
			{ title: 'Speed', text: 'Builds under ten minutes', icon: 'lucide:gauge' },
			{ title: 'Safety', text: null, icon: null },
		]);
	});
});
