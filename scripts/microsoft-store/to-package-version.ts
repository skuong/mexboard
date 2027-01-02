const RELEASE_VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-.+)?$/;
const PART_RESERVED_FOR_THE_STORE = '0';

export function toPackageVersion(releaseVersion: string): string {
	const match = RELEASE_VERSION.exec(releaseVersion);
	if (!match) throw new Error(`"${releaseVersion}" is not a version like 1.46.0.`);
	const [, major, minor, patch] = match;
	return [major, minor, patch, PART_RESERVED_FOR_THE_STORE].join('.');
}
