import { KeyboardSensor, PointerSensor } from '@dnd-kit/react';

/**
 * A slide drags from anywhere on it, its buttons included, once the pointer
 * has moved a little, so a plain press still opens the slide.
 */
export const SLIDE_DRAG_SENSORS = [
	PointerSensor.configure({ preventActivation: () => false }),
	KeyboardSensor,
];
