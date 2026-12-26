/** A drawing's file name without ".excalidraw". */
export const drawingName = (fileName: string) => fileName.replace(/\.excalidraw$/i, '');
