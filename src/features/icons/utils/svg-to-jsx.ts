export function svgToJsx(svg: string): string {
	return svg
		.replace(/<\?xml[\s\S]*?\?>/g, '')
		.replace(/<!DOCTYPE[\s\S]*?>/gi, '')
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (_match, attributes: string, css: string) => {
			const escapedCss = css.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
			return `<style${attributes}>{\`${escapedCss}\`}</style>`;
		})
		.replace(/<[a-zA-Z][^>]*>/g, convertTagAttributes)
		.trim();
}

const ATTRIBUTE_PATTERN = /([\s])([a-zA-Z_:][-a-zA-Z0-9_:.]*)(\s*=\s*)("[^"]*"|'[^']*')/g;

const SPECIAL_ATTRIBUTE_NAMES: Record<string, string> = {
	class: 'className',
	for: 'htmlFor',
	'xlink:href': 'xlinkHref',
	'xml:space': 'xmlSpace',
	'xml:lang': 'xmlLang',
	'xmlns:xlink': 'xmlnsXlink',
};

function convertTagAttributes(tag: string): string {
	return tag.replace(
		ATTRIBUTE_PATTERN,
		(_match, space: string, name: string, equals: string, quotedValue: string) => {
			const jsxName = toJsxAttributeName(name);
			if (jsxName === 'style') {
				return `${space}style=${styleToJsxObject(quotedValue.slice(1, -1))}`;
			}
			return `${space}${jsxName}${equals}${quotedValue}`;
		},
	);
}

function toJsxAttributeName(name: string): string {
	const specialName = SPECIAL_ATTRIBUTE_NAMES[name];
	if (specialName) return specialName;
	if (name.startsWith('data-') || name.startsWith('aria-')) return name;
	return name.replace(/[-:]([a-z])/g, (_match, letter: string) => letter.toUpperCase());
}

function styleToJsxObject(style: string): string {
	const properties = style
		.split(';')
		.map((declaration) => declaration.trim())
		.filter(Boolean)
		.map((declaration) => {
			const separatorIndex = declaration.indexOf(':');
			if (separatorIndex === -1) return undefined;
			const property = declaration.slice(0, separatorIndex).trim();
			const value = declaration.slice(separatorIndex + 1).trim();
			const jsxProperty = property.startsWith('--')
				? `'${property}'`
				: property.replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());
			return `${jsxProperty}: '${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
		})
		.filter((property): property is string => property !== undefined);

	return `{{ ${properties.join(', ')} }}`;
}
