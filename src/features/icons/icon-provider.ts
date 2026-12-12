export type IconProviderId = 'lucide' | 'thesvg';

export type IconProvider = {
	id: IconProviderId;
	label: string;
	description: string;
};

export const ICON_PROVIDERS: IconProvider[] = [
	{ id: 'lucide', label: 'Lucide', description: 'Interface icons, bundled with Mexboard' },
	{ id: 'thesvg', label: 'theSVG', description: 'Brand logos, downloaded when you open them' },
];
