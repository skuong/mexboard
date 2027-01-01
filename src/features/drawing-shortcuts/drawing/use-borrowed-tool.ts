import { useEffect } from 'react';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { finishBorrowing, markBorrowedToolUsed } from './borrowed-tool';

const CAPTURE = { capture: true };

export function useBorrowedTool() {
	useEffect(() => {
		let pointerIsDown = false;

		const onPointerDown = (event: PointerEvent) => {
			pointerIsDown = true;
			if (event.target instanceof HTMLCanvasElement) markBorrowedToolUsed();
		};
		const onPointerUp = () => {
			pointerIsDown = false;
		};
		const onKeyUp = (event: KeyboardEvent) => {
			const previousTool = finishBorrowing(event.code);
			if (!previousTool) return;
			const giveBack = () => usePresentationEditorStore.getState().api?.setActiveTool(previousTool);
			if (pointerIsDown)
				window.addEventListener('pointerup', () => setTimeout(giveBack), { once: true });
			else giveBack();
		};

		window.addEventListener('pointerdown', onPointerDown, CAPTURE);
		window.addEventListener('pointerup', onPointerUp, CAPTURE);
		window.addEventListener('keyup', onKeyUp, CAPTURE);
		return () => {
			window.removeEventListener('pointerdown', onPointerDown, CAPTURE);
			window.removeEventListener('pointerup', onPointerUp, CAPTURE);
			window.removeEventListener('keyup', onKeyUp, CAPTURE);
		};
	}, []);
}
