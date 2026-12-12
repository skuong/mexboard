import { describe, expect, it } from 'vitest';
import {
	buildLucideTagIndex,
	getLucideIconId,
	getLucideIconTags,
} from '@/features/icons/lucide/lucide-tags';

const index = buildLucideTagIndex({
	send: ['email', 'mail'],
	'arrow-down-0-1': ['sort'],
	'grid-2x2': ['table'],
});

describe('getLucideIconId', () => {
	it("uses Lucide's own id when it knows the icon", () => {
		expect(getLucideIconId(index, 'Send')).toBe('send');
		expect(getLucideIconId(index, 'ArrowDown01')).toBe('arrow-down-0-1');
		expect(getLucideIconId(index, 'Grid2x2')).toBe('grid-2x2');
	});

	it('guesses the id from the name before the tags load', () => {
		expect(getLucideIconId(undefined, 'ArrowUpRight')).toBe('arrow-up-right');
		expect(getLucideIconId(undefined, 'Building2')).toBe('building-2');
	});
});

describe('getLucideIconTags', () => {
	it('finds the tags of an icon, or none', () => {
		expect(getLucideIconTags(index, 'Send')).toEqual(['email', 'mail']);
		expect(getLucideIconTags(index, 'Grid2x2')).toEqual(['table']);
		expect(getLucideIconTags(index, 'House')).toEqual([]);
		expect(getLucideIconTags(undefined, 'Send')).toEqual([]);
	});
});
