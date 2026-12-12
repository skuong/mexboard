import { House } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import {
	buildLucideCatalog,
	getLucideCatalog,
	splitIntoWords,
} from '@/features/icons/lucide/lucide-icon-catalog';
import { DEFAULT_LUCIDE_ICON_STYLE } from '@/features/icons/lucide/lucide-icon-style';
import {
	lucideIconToSvg,
	lucideImportSnippet,
	lucideJsxSnippet,
} from '@/features/icons/lucide/lucide-snippets';

describe('Lucide catalog', () => {
	it('has one entry per icon, with its aliases', () => {
		const catalog = getLucideCatalog();
		const house = catalog.find((icon) => icon.componentName === 'House');

		expect(catalog.length).toBeGreaterThan(1500);
		expect(new Set(catalog.map((icon) => icon.componentName)).size).toBe(catalog.length);
		expect(house?.Component).toBe(House);
		expect(house?.aliases).toContain('Home');
		expect(
			house?.aliases.some((alias) => alias.startsWith('Lucide') || alias.endsWith('Icon')),
		).toBe(false);
	});

	it('ignores exports that are not icons in the icon list', () => {
		const icon = House;
		const catalog = buildLucideCatalog(
			{ House: icon },
			{ House: icon, Home: icon, HouseIcon: icon, LucideHouse: icon, createLucideIcon: () => null },
		);
		expect(catalog).toEqual([
			{ componentName: 'House', aliases: ['Home'], searchName: 'house', Component: icon },
		]);
	});

	it('splits component names into search words', () => {
		expect(splitIntoWords('ArrowUpRight')).toBe('arrow up right');
		expect(splitIntoWords('Building2')).toBe('building 2');
		expect(splitIntoWords('AArrowDown')).toBe('a arrow down');
		expect(splitIntoWords('Grid3x3')).toBe('grid 3 x 3');
	});
});

describe('Lucide snippets', () => {
	it('renders the SVG markup with the chosen size and stroke', () => {
		const svg = lucideIconToSvg(House, { size: 32, strokeWidth: 1.5 });

		expect(svg.startsWith('<svg')).toBe(true);
		expect(svg.endsWith('\n</svg>')).toBe(true);
		expect(svg).toContain('width="32"');
		expect(svg).toContain('stroke-width="1.5"');
		expect(svg).toContain('\n  <path');
	});

	it('writes JSX with only the props that differ from the defaults', () => {
		expect(lucideJsxSnippet('House', DEFAULT_LUCIDE_ICON_STYLE)).toBe('<House />');
		expect(lucideJsxSnippet('House', { size: 16, strokeWidth: 2 })).toBe('<House size={16} />');
		expect(lucideJsxSnippet('House', { size: 24, strokeWidth: 1 })).toBe(
			'<House strokeWidth={1} />',
		);
	});

	it('writes the import line', () => {
		expect(lucideImportSnippet('House')).toBe("import { House } from 'lucide-react';");
	});
});
