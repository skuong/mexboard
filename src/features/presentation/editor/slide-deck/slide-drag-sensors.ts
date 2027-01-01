import { KeyboardSensor, PointerSensor } from '@dnd-kit/react';

export const SLIDE_DRAG_SENSORS = [
	PointerSensor.configure({ preventActivation: () => false }),
	KeyboardSensor,
];
