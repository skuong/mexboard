const MERMAID_START =
	/^\s*(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(-v2)?|erDiagram|gantt|pie|mindmap|journey|timeline)\b/;

/** Whether pasted text starts like a Mermaid diagram, such as "flowchart LR". */
export function looksLikeMermaid(text: string): boolean {
	return MERMAID_START.test(text);
}
