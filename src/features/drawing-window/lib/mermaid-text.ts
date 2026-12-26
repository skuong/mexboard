const MERMAID_START =
	/^\s*(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(-v2)?|erDiagram|gantt|pie|mindmap|journey|timeline)\b/;

export function looksLikeMermaid(text: string): boolean {
	return MERMAID_START.test(text);
}
