import type { LicenseNotice } from '@/features/licenses/license-notice';
import licenseNotices from '@/features/licenses/license-notices.json';

export const packageNotices: LicenseNotice[] = licenseNotices.packages;
export const rustLibraryNotices: LicenseNotice[] = licenseNotices.rustLibraries;
export const fontNotices: LicenseNotice[] = licenseNotices.fonts;

export const titleOf = (notice: LicenseNotice) => notice.names[0];

export function describeOtherNames({ names: [, ...otherNames] }: LicenseNotice) {
	if (otherNames.length === 0) return null;
	return otherNames.length === 1 ? `and ${otherNames[0]}` : `and ${otherNames.length} more`;
}
