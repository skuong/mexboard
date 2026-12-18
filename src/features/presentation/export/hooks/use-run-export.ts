import { useCallback } from 'react';
import { runExport } from '../lib/run-export';
import { saveExport } from '../lib/save-export';
import { useExportDialogStore } from '../stores/export-dialog-store';

/** Makes the export the dialog describes and saves it, keeping the footer up to date. */
export function useRunExport() {
	const setStatus = useExportDialogStore((state) => state.setStatus);

	return useCallback(async () => {
		const { scene, options } = useExportDialogStore.getState();
		if (!scene) return;
		setStatus({ kind: 'exporting' });
		try {
			const path = await saveExport(await runExport(scene, options));
			setStatus({ kind: 'saved', path });
		} catch (error) {
			console.error('Presentation export failed', error);
			const message = error instanceof Error ? error.message : String(error);
			setStatus({ kind: 'failed', message });
		}
	}, [setStatus]);
}
