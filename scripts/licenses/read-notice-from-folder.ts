import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { joinWrappedLines } from './join-wrapped-lines.ts';
import type { LicensedSoftware } from './licensed-software.ts';
import { readNoticeFile } from './read-notice-file.ts';

const LICENSE_FILE = /^(?:licen[sc]e|copying)/i;

const APACHE_NOTICE = { license: 'Apache-2.0', text: readNoticeFile('apache-2.0.txt') };

type SoftwareInFolder = {
	name: string;
	license?: string;
	folder: string;
	noticeFileElsewhere?: string;
};

const listAlternatives = (license: string) =>
	license.split(/\sOR\s|\//).map((alternative) => alternative.replace(/[()\s]/g, ''));

function chooseLicenseFiles(license: string, licenseFiles: string[]) {
	if (/\sAND\s/.test(license)) return licenseFiles;
	return [licenseFiles.find((file) => /mit/i.test(file)) ?? licenseFiles[0]];
}

function licenseNameFrom(text: string) {
	if (text.includes('Apache License')) return 'Apache-2.0';
	if (text.includes('Permission is hereby granted, free of charge')) return 'MIT';
	throw new Error(`Unknown license: ${text.slice(0, 80)}`);
}

export function readNoticeFromFolder({
	name,
	license = '',
	folder,
	noticeFileElsewhere,
}: SoftwareInFolder): LicensedSoftware {
	const alternatives = listAlternatives(license);
	const offersAChoice = alternatives.length > 1 && !/\sAND\s/.test(license);
	if (offersAChoice && alternatives.includes('Apache-2.0')) return { name, ...APACHE_NOTICE };

	const licenseFiles = readdirSync(folder)
		.filter((file) => LICENSE_FILE.test(file))
		.sort();
	if (licenseFiles.length === 0 && !noticeFileElsewhere) {
		if (license === 'Apache-2.0') return { name, ...APACHE_NOTICE };
		throw new Error(`${name} (${license}) has no license file in ${folder}`);
	}

	const text =
		licenseFiles.length === 0 && noticeFileElsewhere
			? readNoticeFile(noticeFileElsewhere)
			: chooseLicenseFiles(license, licenseFiles)
					.map((file) => joinWrappedLines(readFileSync(join(folder, file), 'utf-8')))
					.join('\n\n');
	const chosenLicense = offersAChoice && alternatives.includes('MIT') ? 'MIT' : license;
	return { name, license: chosenLicense || licenseNameFrom(text), text };
}
