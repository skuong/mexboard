import type { SvgNode } from '../svg-tree';

export function svgNode(
	tag: string,
	attributes: Record<string, string | number> = {},
	children: readonly SvgNode[] = [],
): SvgNode {
	const texts = Object.entries(attributes).map(([name, value]) => [name, String(value)]);
	return { tag, attributes: Object.fromEntries(texts), children };
}
