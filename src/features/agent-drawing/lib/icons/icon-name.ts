export type IconSource = 'lucide' | 'thesvg' | 'library';

export type IconName = { source: IconSource; name: string };

const ICON_NAME = /^(lucide|thesvg|library):(.+)$/s;

export function parseIconName(text: string): IconName | null {
	const [, source, name] = text.trim().match(ICON_NAME) ?? [];
	if (!source || !name?.trim()) return null;
	return { source: source as IconSource, name: name.trim() };
}

export function formatIconName(source: IconSource, name: string): string {
	return `${source}:${name}`;
}
