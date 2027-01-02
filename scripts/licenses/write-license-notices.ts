import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createCrateNotices } from './create-crate-notices.ts';
import { createFontNotices } from './create-font-notices.ts';
import { createPackageNotices } from './create-package-notices.ts';
import { listPackagesInTheApp } from './list-packages-in-the-app.ts';

const NOTICES_FILE = 'src/features/licenses/license-notices.json';

const notices = {
	packages: createPackageNotices(listPackagesInTheApp()),
	rustLibraries: createCrateNotices(),
	fonts: createFontNotices(),
};
writeFileSync(NOTICES_FILE, `${JSON.stringify(notices, null, '\t')}\n`);
execFileSync('pnpm', ['exec', 'biome', 'format', '--write', NOTICES_FILE], { stdio: 'inherit' });
