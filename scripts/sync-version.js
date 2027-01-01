#!/usr/bin/env node

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

const packageJsonPath = join(rootDir, 'package.json');
const cargoTomlPath = join(rootDir, 'src-tauri', 'Cargo.toml');
const cargoLockPath = join(rootDir, 'src-tauri', 'Cargo.lock');
const tauriConfPath = join(rootDir, 'src-tauri', 'tauri.conf.json');

const PACKAGES_SHARING_APP_VERSION = ['mexboard', 'mexboard-cli'];

function setLockedVersion(cargoLock, packageName) {
	const lockedVersion = new RegExp(`(?<=name = "${packageName}"\\nversion = ")[^"]+`);
	return cargoLock.replace(lockedVersion, newVersion);
}

function withNumericPreReleaseForWindowsInstallers(version) {
	const [baseVersion, ...preReleaseParts] = version.split('-');
	if (preReleaseParts.length === 0) return version;
	const numbers = preReleaseParts.join('-').match(/\d+/g) ?? ['0'];
	return `${baseVersion}-${numbers.join('.')}`;
}

const requestedVersion = process.argv[2] || process.env.RELEASE_VERSION;

const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
const newVersion = requestedVersion || packageJson.version;

if (!newVersion) {
	console.error('No version found in package.json');
	process.exit(1);
}

if (requestedVersion) {
	packageJson.version = requestedVersion;
	writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, '\t')}\n`, 'utf-8');
	console.log(`Updated package.json version to ${requestedVersion}`);
}

const cargoToml = readFileSync(cargoTomlPath, 'utf-8');
const updatedCargoToml = cargoToml.replace(/^version = ".*"$/m, `version = "${newVersion}"`);
writeFileSync(cargoTomlPath, updatedCargoToml, 'utf-8');
console.log(`Updated Cargo.toml version to ${newVersion}`);

if (existsSync(cargoLockPath)) {
	const cargoLock = readFileSync(cargoLockPath, 'utf-8');
	const updatedCargoLock = PACKAGES_SHARING_APP_VERSION.reduce(setLockedVersion, cargoLock);

	writeFileSync(cargoLockPath, updatedCargoLock, 'utf-8');
	console.log(`Updated Cargo.lock version to ${newVersion}`);
}

const tauriConf = JSON.parse(readFileSync(tauriConfPath, 'utf-8'));

const tauriVersion = withNumericPreReleaseForWindowsInstallers(newVersion);
tauriConf.version = tauriVersion;
writeFileSync(tauriConfPath, `${JSON.stringify(tauriConf, null, 2)}\n`, 'utf-8');
console.log(`Updated tauri.conf.json version to ${tauriVersion} (sanitized from ${newVersion})`);
