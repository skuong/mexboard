import type { LicensedSoftware } from './licensed-software.ts';

const unique = (values: string[]) => [...new Set(values)];

export function joinNoticesOfVersions(versions: LicensedSoftware[]): LicensedSoftware[] {
	const versionsByName = Map.groupBy(versions, ({ name }) => name);
	return [...versionsByName].map(([name, sameSoftware]) => ({
		name,
		license: unique(sameSoftware.map(({ license }) => license)).join(', '),
		text: unique(sameSoftware.map(({ text }) => text)).join('\n\n'),
	}));
}
