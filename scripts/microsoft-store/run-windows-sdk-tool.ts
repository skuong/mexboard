import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const PROGRAM_FILES = process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)';
const SDK_PROGRAMS_FOLDER = join(PROGRAM_FILES, 'Windows Kits', '10', 'bin');

function newestFirst(oneVersion: string, otherVersion: string): number {
	return otherVersion.localeCompare(oneVersion, undefined, { numeric: true });
}

function findWindowsSdkTool(fileName: string): string {
	const sdkVersions = readdirSync(SDK_PROGRAMS_FOLDER).sort(newestFirst);
	const possiblePaths = sdkVersions.map((sdkVersion) =>
		join(SDK_PROGRAMS_FOLDER, sdkVersion, 'x64', fileName),
	);
	const toolPath = possiblePaths.find((path) => existsSync(path));
	if (!toolPath) {
		throw new Error(`Install the Windows SDK: ${fileName} isn't in ${SDK_PROGRAMS_FOLDER}.`);
	}
	return toolPath;
}

export function runWindowsSdkTool(fileName: string, toolArguments: string[]): void {
	execFileSync(findWindowsSdkTool(fileName), toolArguments, { stdio: 'inherit' });
}
