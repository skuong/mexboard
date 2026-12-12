#!/usr/bin/env node

/**
 * Writes the `latest.json` manifest that the Tauri updater reads.
 *
 * Run in the publish job after every build artifact has been downloaded into
 * one folder. It pairs each update bundle with the `.sig` file `tauri build`
 * wrote next to it, and points each platform at the asset URL the GitHub
 * release will have once semantic-release uploads the folder.
 *
 * Usage: node scripts/generate-updater-manifest.js <assets-dir> <tag> <version>
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const [assetsDir, tag, version] = process.argv.slice(2);

if (!assetsDir || !tag || !version) {
	console.error('Usage: generate-updater-manifest.js <assets-dir> <tag> <version>');
	process.exit(1);
}

const repository = process.env.GITHUB_REPOSITORY || 'skuong/mexboard';
// upload-artifact keeps each bundle's subfolder (appimage/, nsis/, ...), so
// look through the whole tree. Release assets are uploaded by file name only.
const paths = readdirSync(assetsDir, { recursive: true }).map((path) => join(assetsDir, path));
const files = paths.map((path) => basename(path));

/**
 * Each update bundle the app can install itself. The updater looks up
 * `{os}-{arch}-{installer}` first and falls back to `{os}-{arch}`, so the
 * `fallback` bundle of each platform also fills the plain key.
 */
const bundles = [
	{
		installer: 'appimage',
		os: 'linux',
		pattern: /_(amd64|aarch64)\.AppImage$/,
		required: true,
		fallback: true,
	},
	{ installer: 'deb', os: 'linux', pattern: /_(amd64|arm64)\.deb$/ },
	{ installer: 'rpm', os: 'linux', pattern: /\.(x86_64|aarch64)\.rpm$/ },
	{
		installer: 'nsis',
		os: 'windows',
		pattern: /_(x64|arm64)-setup\.exe$/,
		required: true,
		fallback: true,
	},
	{ installer: 'msi', os: 'windows', pattern: /_(x64|arm64)_[\w-]+\.msi$/ },
	{
		installer: 'app',
		os: 'darwin',
		pattern: /_(aarch64|x64)\.app\.tar\.gz$/,
		required: true,
		fallback: true,
	},
];

const archNames = {
	amd64: 'x86_64',
	x86_64: 'x86_64',
	x64: 'x86_64',
	aarch64: 'aarch64',
	arm64: 'aarch64',
};

const platforms = {};
const missing = [];

for (const bundle of bundles) {
	const matches = paths.filter((path) => bundle.pattern.test(basename(path)));

	if (matches.length === 0) {
		if (bundle.required) missing.push(`${bundle.os} ${bundle.installer} bundle`);
		continue;
	}

	for (const path of matches) {
		const file = basename(path);
		const sigPath = `${path}.sig`;
		if (!existsSync(sigPath)) {
			if (bundle.required) missing.push(`${file}.sig`);
			else console.warn(`Skipping ${file}: no ${file}.sig next to it`);
			continue;
		}

		const arch = archNames[file.match(bundle.pattern)[1]];
		const entry = {
			signature: readFileSync(sigPath, 'utf-8').trim(),
			url: `https://github.com/${repository}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(file)}`,
		};

		platforms[`${bundle.os}-${arch}-${bundle.installer}`] = entry;
		if (bundle.fallback) platforms[`${bundle.os}-${arch}`] = entry;
	}
}

if (missing.length > 0) {
	console.error(`Cannot write the updater manifest, missing: ${missing.join(', ')}`);
	console.error(`Files found in ${assetsDir}: ${files.join(', ')}`);
	process.exit(1);
}

const manifest = {
	version,
	notes: `See https://github.com/${repository}/releases/tag/${tag}`,
	pub_date: new Date().toISOString(),
	platforms,
};

const outputPath = join(assetsDir, 'latest.json');
writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Wrote ${outputPath} for ${Object.keys(platforms).join(', ')}`);
