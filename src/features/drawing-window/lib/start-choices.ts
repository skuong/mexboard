import { CaptureUpdateAction, convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { commands } from '@/bindings';
import { mermaidDiagram } from '@/features/agent-drawing/lib/outline/mermaid-diagram';
import { addSlide } from '@/features/presentation/editor/lib/add-slide';
import { goToSlide } from '@/features/presentation/editor/lib/go-to-slide';
import { PRESENTATION_SIDEBAR_NAME } from '@/features/presentation/editor/lib/sidebar-name';
import { whenCanvasSettles } from '@/features/presentation/editor/lib/when-canvas-settles';
import type { SceneRect } from '@/features/presentation/model/deck';
import { looksLikeMermaid } from './mermaid-text';

export type StartChoice = 'blank' | 'deck' | 'flowchart' | 'clipboard';

const STARTER_FLOWCHART = 'flowchart LR\n  A[Idea] --> B[Plan] --> C[Ship]';
const MAX_PASTED_CHARACTERS = 4000;

/** Puts what the new drawing starts with on the canvas. */
export async function applyStartChoice(api: ExcalidrawImperativeAPI, choice: StartChoice) {
	if (choice === 'deck') startDeck(api);
	if (choice === 'flowchart') await placeDiagram(api, STARTER_FLOWCHART);
	if (choice === 'clipboard') await placeClipboard(api);
}

function startDeck(api: ExcalidrawImperativeAPI) {
	const frameId = addSlide(api, []);
	api.toggleSidebar({ name: PRESENTATION_SIDEBAR_NAME, force: true });
	whenCanvasSettles(api, () => goToSlide(api, frameId));
}

async function placeClipboard(api: ExcalidrawImperativeAPI) {
	const result = await commands.readClipboard();
	const text = result.status === 'ok' ? result.data?.trim() : null;
	if (!text) return;
	if (looksLikeMermaid(text) && (await placeDiagram(api, text))) return;
	const [element] = convertToExcalidrawElements([
		{
			type: 'text',
			text: text.slice(0, MAX_PASTED_CHARACTERS),
			fontSize: 20,
			...pastedTextPosition(api),
		},
	]);
	addToScene(api, [element]);
}

/** Draws Mermaid as shapes in the middle of the view. Returns false when it isn't valid Mermaid. */
async function placeDiagram(api: ExcalidrawImperativeAPI, source: string) {
	try {
		const { elements, files } = await mermaidDiagram(source, middleOfView(api));
		addToScene(api, elements, files);
		return true;
	} catch {
		return false;
	}
}

function addToScene(
	api: ExcalidrawImperativeAPI,
	elements: ExcalidrawElement[],
	files: BinaryFiles = {},
) {
	api.addFiles(Object.values(files));
	api.updateScene({
		elements: [...api.getSceneElementsIncludingDeleted(), ...elements],
		captureUpdate: CaptureUpdateAction.IMMEDIATELY,
	});
}

function visibleArea(api: ExcalidrawImperativeAPI): SceneRect {
	const { scrollX, scrollY, zoom, width, height } = api.getAppState();
	return { x: -scrollX, y: -scrollY, width: width / zoom.value, height: height / zoom.value };
}

function pastedTextPosition(api: ExcalidrawImperativeAPI) {
	const area = visibleArea(api);
	return { x: area.x + area.width * 0.3, y: area.y + area.height * 0.35 };
}

function middleOfView(api: ExcalidrawImperativeAPI): SceneRect {
	const area = visibleArea(api);
	return {
		x: area.x + area.width * 0.2,
		y: area.y + area.height * 0.25,
		width: area.width * 0.6,
		height: area.height * 0.5,
	};
}
