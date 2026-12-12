/**
 * How freely a theSVG logo can be reused, judged from the license theSVG
 * records for it. This is a guide for the picker, not legal advice: brand
 * logos are trademarks whatever their copyright license says.
 */
export type ThesvgLicenseKind =
	/** Public domain or a permissive license (CC0, MIT, Apache, BSD…). */
	| 'open'
	/** Free to reuse if the author is credited (CC BY). */
	| 'credit-required'
	/** Brand-only, proprietary, copyleft, no-derivatives or unknown terms. */
	| 'restricted';

const OPEN_LICENSES = new Set([
	'cc0-1.0',
	'mit',
	'mit-0',
	'isc',
	'apache-2.0',
	'bsd-2-clause',
	'bsd-3-clause',
	'unlicense',
	'0bsd',
]);

const CREDIT_REQUIRED_LICENSES = new Set(['cc-by-4.0', 'cc-by-3.0', 'cc-by-2.0']);

export function getThesvgLicenseKind(license: string | null): ThesvgLicenseKind {
	if (!license) return 'restricted';
	const normalizedLicense = license.trim().toLocaleLowerCase();

	if (OPEN_LICENSES.has(normalizedLicense)) return 'open';
	if (normalizedLicense.startsWith('public domain')) return 'open';
	if (CREDIT_REQUIRED_LICENSES.has(normalizedLicense)) return 'credit-required';
	return 'restricted';
}

export function describeThesvgLicense(license: string | null): string {
	const licenseName = license ?? 'No license recorded';
	switch (getThesvgLicenseKind(license)) {
		case 'open':
			return licenseName;
		case 'credit-required':
			return `${licenseName}: credit the author`;
		case 'restricted':
			return `${licenseName}: check the brand's terms before use`;
	}
}
