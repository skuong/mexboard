import { useMemo } from 'react';
import { FORMAT_CAPABILITIES } from '../model/export-options';
import { type ExportPage, exportPages } from '../model/export-pages';
import { useExportDialogStore } from '../stores/export-dialog-store';

export function usePreviewPages(): ExportPage[] {
	const slides = useExportDialogStore((state) => state.scene?.slides);
	const format = useExportDialogStore((state) => state.options.format);
	const pageMode = useExportDialogStore((state) => state.options.pageMode);
	return useMemo(() => {
		const mode = FORMAT_CAPABILITIES[format].hasPages ? pageMode : 'slide';
		return slides ? exportPages(slides, mode) : [];
	}, [slides, format, pageMode]);
}
