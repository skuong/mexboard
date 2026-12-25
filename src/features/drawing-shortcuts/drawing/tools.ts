import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import type { DrawingCommandId } from '../commands';

type ToolType = Exclude<Parameters<ExcalidrawImperativeAPI['setActiveTool']>[0]['type'], 'custom'>;

/** Which Excalidraw tool each tool command picks. */
export const TOOLS = {
	select: 'selection',
	draw: 'freedraw',
	eraser: 'eraser',
	arrow: 'arrow',
	line: 'line',
	rectangle: 'rectangle',
	diamond: 'diamond',
	ellipse: 'ellipse',
	text: 'text',
	laser: 'laser',
	frame: 'frame',
} as const satisfies Partial<Record<DrawingCommandId, ToolType>>;

export type ToolCommandId = keyof typeof TOOLS;

export const TOOL_COMMAND_IDS = Object.keys(TOOLS) as ToolCommandId[];

export const commandOfTool = (tool: string) =>
	TOOL_COMMAND_IDS.find((id) => TOOLS[id] === tool) ?? null;
