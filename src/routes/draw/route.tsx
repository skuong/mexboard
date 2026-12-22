import { createFileRoute } from '@tanstack/react-router';
import { DrawingWindow } from '@/features/drawing-window/components/drawing-window';

export const Route = createFileRoute('/draw')({
	component: DrawingWindow,
});
