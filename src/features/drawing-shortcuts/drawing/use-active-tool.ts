import { useCallback, useSyncExternalStore } from 'react';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { commandOfTool } from './tools';

/** The command for the tool Excalidraw has now, or null for a tool without one. */
export function useActiveTool() {
	const api = usePresentationEditorStore((state) => state.api);
	const subscribe = useCallback(
		(onChange: () => void) => api?.onChange(onChange) ?? (() => undefined),
		[api],
	);
	const tool = useSyncExternalStore(subscribe, () => api?.getAppState().activeTool.type ?? null);
	return tool && commandOfTool(tool);
}
