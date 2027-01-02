import type { LicenseNotice } from '../../src/features/licenses/license-notice.ts';
import type { LicensedSoftware } from './licensed-software.ts';

const withoutLineBreaks = (text: string) => text.replace(/\s+/g, ' ').trim();

const withoutScopeMark = (name: string) => name.replace(/^@/, '');

const byTitle = (left: LicenseNotice, right: LicenseNotice) =>
	withoutScopeMark(left.names[0]).localeCompare(withoutScopeMark(right.names[0]), 'en');

export function groupByNotice(software: LicensedSoftware[]): LicenseNotice[] {
	const noticesByText = new Map<string, LicenseNotice>();
	for (const { name, license, text } of software) {
		const key = withoutLineBreaks(text);
		const notice = noticesByText.get(key);
		if (notice) notice.names.push(name);
		else noticesByText.set(key, { names: [name], license, text });
	}
	return [...noticesByText.values()].sort(byTitle);
}
