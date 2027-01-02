import type { StoreIdentity } from './store-identity.ts';

export type ManifestValues = StoreIdentity & { packageVersion: string };

const XML_ESCAPES: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
};

const escapeXml = (text: string) => text.replace(/[&<>"]/g, (character) => XML_ESCAPES[character]);

export function fillManifest(template: string, values: ManifestValues): string {
	return template.replace(/\{\{(\w+)\}\}/g, (_, field: string) => {
		const value = values[field as keyof ManifestValues];
		if (value === undefined) throw new Error(`The manifest asks for an unknown "${field}".`);
		return escapeXml(value);
	});
}
