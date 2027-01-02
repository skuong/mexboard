import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fillManifest, type ManifestValues } from './fill-manifest.ts';

const BUILT_APP = 'src-tauri/target/release/mexboard.exe';
const BUILT_MXB = 'src-tauri/binaries/mxb-x86_64-pc-windows-msvc.exe';
const IMAGES = 'src-tauri/windows/microsoft-store/images';
const MANIFEST_TEMPLATE = 'src-tauri/windows/microsoft-store/AppxManifest.template.xml';

export function collectPackageContents(
	contentsFolder: string,
	manifestValues: ManifestValues,
): void {
	mkdirSync(contentsFolder, { recursive: true });
	copyFileSync(BUILT_APP, join(contentsFolder, 'mexboard.exe'));
	copyFileSync(BUILT_MXB, join(contentsFolder, 'mxb.exe'));
	cpSync(IMAGES, join(contentsFolder, 'images'), { recursive: true });

	const manifestTemplate = readFileSync(MANIFEST_TEMPLATE, 'utf-8');
	const manifest = fillManifest(manifestTemplate, manifestValues);
	writeFileSync(join(contentsFolder, 'AppxManifest.xml'), manifest);
}
