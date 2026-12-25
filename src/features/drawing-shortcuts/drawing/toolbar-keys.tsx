import { keycapsOf } from '../keys/binding';
import { currentKey, isKeyChanged } from '../keys/drawing-keys';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { TOOL_COMMAND_IDS, TOOLS } from './tools';

/** Excalidraw prints its own number on each tool. This prints the key that works now instead. */
function toolbarKeyRule(tool: string, keycaps: string[]) {
	const label = keycaps.join('+').replace('Shift+', '\u21e7');
	const badge = `.excalidraw .ToolIcon:has([data-testid='toolbar-${tool}']) .ToolIcon__keybinding`;
	return `
		${badge} { font-size: 0; }
		${badge}::after { content: ${JSON.stringify(label)}; font-size: 0.625rem; }`;
}

export function ToolbarKeys() {
	const { keys } = useDrawingKeys();
	const rules = TOOL_COMMAND_IDS.filter(
		(id) => keys.preset === 'leftHand' || isKeyChanged(keys, id),
	).map((id) => {
		const binding = currentKey(keys, id);
		return toolbarKeyRule(TOOLS[id], binding ? keycapsOf(binding) : []);
	});
	return <style>{rules.join('\n')}</style>;
}
