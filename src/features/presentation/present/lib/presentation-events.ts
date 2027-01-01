import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { SceneRect } from '../../model/deck';
import type { DeckPosition } from '../../model/deck-position';
import type { PresentationTimer } from '../../model/presentation-timer';

export const DRAW_WINDOW_LABEL = 'draw';
export const AUDIENCE_WINDOW_LABEL = 'present-audience';
export const PRESENTER_WINDOW_LABEL = 'present-presenter';

export const PresentationEvent = {
	sceneRequest: 'presentation::scene-request',
	scene: 'presentation::scene',
	state: 'presentation::state',
	stateRequest: 'presentation::state-request',
	laser: 'presentation::laser',
	end: 'presentation::end',
} as const;

export type PresentationSnapshot = {
	title: string;
	elements: readonly ExcalidrawElement[];
	files: BinaryFiles;
	theme: 'light' | 'dark';
	viewBackgroundColor: string;
	startFrameId: string | null;
	rehearsing?: boolean;
};

export type SceneRequest = { from: string };

export type SharedPresentationState = {
	position: DeckPosition;
	blackout: boolean;
	laserOn: boolean;
	timer: PresentationTimer;
	ink: InkStroke[];
	zoom: SceneRect | null;
	ended: boolean;
};

export type InkStroke = { points: [number, number][] };

export type StateMessage = { from: string; state: SharedPresentationState };

export type LaserMessage = { from: string; x: number; y: number; glides: boolean };
