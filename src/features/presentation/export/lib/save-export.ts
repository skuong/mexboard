import { commands } from '@/bindings';
import { runCommand } from '@/lib/run-command';
import { toBase64 } from './base64';
import type { ExportFile } from './export-file';

export function saveExport(file: ExportFile): Promise<string> {
	return runCommand(commands.savePresentationExport(file.name, toBase64(file.bytes)));
}
