import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fillManifest } from '../fill-manifest.ts';

const values = {
	packageName: '12345Dara.Mexboard',
	publisher: 'CN=1A2B',
	publisherDisplayName: 'Dara & Co',
	reservedAppName: 'Mexboard',
	packageVersion: '1.46.0.0',
};

describe('fillManifest', () => {
	it("fills in everything that Mexboard's manifest asks for", () => {
		const template = readFileSync(
			'src-tauri/windows/microsoft-store/AppxManifest.template.xml',
			'utf-8',
		);
		const manifest = fillManifest(template, values);
		expect(manifest).toContain('Publisher="CN=1A2B"');
		expect(manifest).toContain('<PublisherDisplayName>Dara &amp; Co</PublisherDisplayName>');
		expect(manifest).not.toContain('{{');
	});

	it('refuses a manifest with a field nobody fills in', () => {
		expect(() => fillManifest('<Logo>{{logo}}</Logo>', values)).toThrow('unknown "logo"');
	});
});
