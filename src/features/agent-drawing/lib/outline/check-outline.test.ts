import { describe, expect, it } from 'vitest';
import type { OutlineSlide_Serialize } from '@/bindings';
import { checkOutline } from './check-outline';

const checking = (slide: Partial<OutlineSlide_Serialize>) => () =>
	checkOutline([{ key: 'a', ...slide }]);

describe('checkOutline', () => {
	it('wants a key of its own for every slide', () => {
		expect(() => checkOutline([{ key: ' ' }])).toThrow('needs a key');
		expect(() => checkOutline([{ key: 'a' }, { key: 'a' }])).toThrow('share the key "a"');
	});

	it('wants one value for each step of a line chart', () => {
		const chart = {
			kind: 'lines' as const,
			steps: ['2025', '2026'],
			series: [{ label: 'Rent', values: [1, 2, 3] }],
		};
		expect(checking({ chart })).toThrow('"Rent" has 3 values for 2 steps');
	});

	it('refuses bars below zero and a whole of nothing', () => {
		const valuesOf = (value: number) => [{ label: 'Loss', value }];
		expect(checking({ chart: { kind: 'bars', values: valuesOf(-1) } })).toThrow('below zero');
		expect(checking({ chart: { kind: 'parts', values: valuesOf(0) } })).toThrow('add up to zero');
	});

	it('compares two or three sides', () => {
		expect(checking({ compare: { sides: [{ title: 'Buy' }] } })).toThrow('two or 3 sides');
		expect(checking({ compare: { sides: [{ title: 'Buy' }, { title: 'Rent' }] } })).not.toThrow();
	});
});
