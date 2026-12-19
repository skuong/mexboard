import { commands } from '@/bindings';
import { toBase64 } from './base64';
import type { ExportFile } from './export-file';

/** Saves the export to the Downloads folder and returns where it went. */
export async function saveExport(file: ExportFile): Promise<string> {
	const result = await commands.savePresentationExport(file.name, toBase64(file.bytes));
	if (result.status === 'error') throw new Error(result.error);
	return result.data;
}
