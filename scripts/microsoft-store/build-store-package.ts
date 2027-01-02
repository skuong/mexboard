import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { collectPackageContents } from './collect-package-contents.ts';
import { indexImagesBySize } from './index-images-by-size.ts';
import { runWindowsSdkTool } from './run-windows-sdk-tool.ts';
import { hasPlaceholders, readStoreIdentity } from './store-identity.ts';
import { toPackageVersion } from './to-package-version.ts';

const IDENTITY_FILE = 'src-tauri/windows/microsoft-store/store-identity.json';
const OUTPUT_FOLDER = 'src-tauri/target/release/bundle/microsoft-store';
const CONTENTS_FOLDER = join(OUTPUT_FOLDER, 'contents');
const IMAGE_INDEX_SETTINGS_FILE = join(OUTPUT_FOLDER, 'image-index-settings.xml');

const releaseVersion = process.argv[2];
if (!releaseVersion) {
	console.error('Usage: build-store-package.ts <version>');
	process.exit(1);
}

const packageVersion = toPackageVersion(releaseVersion);
const packageFile = join(OUTPUT_FOLDER, `Mexboard_${packageVersion}_x64.msix`);
const identity = readStoreIdentity(IDENTITY_FILE);

rmSync(OUTPUT_FOLDER, { recursive: true, force: true });
collectPackageContents(CONTENTS_FOLDER, { ...identity, packageVersion });
indexImagesBySize(CONTENTS_FOLDER, IMAGE_INDEX_SETTINGS_FILE);
runWindowsSdkTool('makeappx.exe', ['pack', '/d', CONTENTS_FOLDER, '/p', packageFile, '/o']);

console.log(`The Microsoft Store package is ready: ${packageFile}`);
if (hasPlaceholders(identity)) {
	console.log(
		`::warning::The Microsoft Store will refuse this package until ${IDENTITY_FILE} holds the values from Partner Center.`,
	);
}
