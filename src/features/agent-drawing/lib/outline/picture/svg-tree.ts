import { PictureProblem } from './picture-problem';

export type SvgNode = {
	tag: string;
	attributes: Readonly<Record<string, string>>;
	children: readonly SvgNode[];
};

export function readSvgTree(svg: string): SvgNode {
	const parsed = new DOMParser().parseFromString(svg.trim(), 'image/svg+xml');
	const error = parsed.querySelector('parsererror');
	if (error || parsed.documentElement.localName !== 'svg') {
		throw new PictureProblem("the picture's drawing isn't readable SVG. Start it with <svg>.");
	}
	return nodeOf(parsed.documentElement);
}

function nodeOf(element: Element): SvgNode {
	const attributes = Array.from(element.attributes, ({ name, value }) => [name, value]);
	return {
		tag: element.localName,
		attributes: { ...Object.fromEntries(attributes), ...styleOf(element) },
		children: Array.from(element.children, nodeOf),
	};
}

function styleOf(element: Element): Record<string, string> {
	const declarations = element.getAttribute('style')?.split(';') ?? [];
	return Object.fromEntries(
		declarations
			.map((declaration) => declaration.split(':').map((part) => part.trim()))
			.filter(([name, value]) => name && value),
	);
}
