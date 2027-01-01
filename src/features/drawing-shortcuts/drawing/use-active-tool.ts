import { useCallback, useSyncExternalStore } from 'react';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { commandOfTool } from './tools';

export function useActiveTool() {
	const api = usePresentationEditorStore((state) => state.api);
	const subscribe = useCallback(
		(onChange: () => void) => api?.onChange(onChange) ?? (() => undefined),
		[api],
	);
	const tool = useSyncExternalStore(subscribe, () => api?.getAppState().activeTool.type ?? null);
	return tool && commandOfTool(tool);
}
