import { icons } from 'lucide-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { pathStrokes } from './path-strokes';

it('can redraw every path of every Lucide icon', () => {
	const unreadable = Object.entries(icons).filter(([, Icon]) => {
		const svg = renderToStaticMarkup(createElement(Icon));
		const paths = [...svg.matchAll(/ d="([^"]+)"/g)].map(([, path = '']) => path);
		return paths.some((path) => pathStrokes(path).length === 0);
	});
	expect(unreadable.map(([name]) => name)).toEqual([]);
});
