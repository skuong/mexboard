import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readNoticeFromFolder } from '../read-notice-from-folder.ts';

describe('readNoticeFromFolder', () => {
	let folder: string;

	beforeEach(() => {
		folder = mkdtempSync(join(tmpdir(), 'mexboard-notice-'));
	});

	afterEach(() => rmSync(folder, { recursive: true }));

	const saveLicenseFiles = (files: Record<string, string>) => {
		for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
	};

	it('picks the Apache license when there is a choice, so that one row covers them all', () => {
		saveLicenseFiles({ 'LICENSE-APACHE': 'Apache', 'LICENSE-MIT': 'MIT, Tauri' });
		const notice = readNoticeFromFolder({ name: 'tauri', license: 'Apache-2.0 OR MIT', folder });
		expect(notice.license).toBe('Apache-2.0');
		expect(notice.text).toContain('Version 2.0, January 2004');
	});

	it('picks the MIT license over the other ones on offer', () => {
		saveLicenseFiles({ COPYING: 'Either one', 'LICENSE-MIT': 'MIT, Andrew' });
		const notice = readNoticeFromFolder({ name: 'memchr', license: 'Unlicense OR MIT', folder });
		expect(notice).toEqual({ name: 'memchr', license: 'MIT', text: 'MIT, Andrew' });
	});

	it('shows every license when all of them apply', () => {
		saveLicenseFiles({ LICENSE: 'Apache', 'LICENSE-BoringSSL': 'ISC' });
		const notice = readNoticeFromFolder({ name: 'ring', license: 'Apache-2.0 AND ISC', folder });
		expect(notice.text).toBe('Apache\n\nISC');
	});

	it('fails for software whose notice is missing', () => {
		expect(() => readNoticeFromFolder({ name: 'block', license: 'MIT', folder })).toThrow(
			'block (MIT) has no license file',
		);
	});
});
