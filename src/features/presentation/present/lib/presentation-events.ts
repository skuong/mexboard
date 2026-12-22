import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { SceneRect } from '../../model/deck';
import type { DeckPosition } from '../../model/deck-position';
import type { PresentationTimer } from '../../model/presentation-timer';

export const DRAW_WINDOW_LABEL = 'draw';
export const AUDIENCE_WINDOW_LABEL = 'present-audience';
export const PRESENTER_WINDOW_LABEL = 'present-presenter';

export const PresentationEvent = {
	/** A presentation window asks the drawing window for the scene. */
	sceneRequest: 'presentation::scene-request',
	/** The drawing window's answer, sent to the window that asked. */
	scene: 'presentation::scene',
	/** A window moved the presentation; the others follow. */
	state: 'presentation::state',
	/** A window that just opened asks the others where the presentation is. */
	stateRequest: 'presentation::state-request',
	laser: 'presentation::laser',
	end: 'presentation::end',
} as const;

/** The drawing as it was when Present was pressed. */
export type PresentationSnapshot = {
	/** The drawing's name, shown on the phone remote. */
	title: string;
	elements: readonly ExcalidrawElement[];
	files: BinaryFiles;
	theme: 'light' | 'dark';
	viewBackgroundColor: string;
	/** The slide to start on; null starts on the first. */
	startFrameId: string | null;
	/** A rehearsal opens only the presenter view and keeps the time spent on each slide. */
	rehearsing?: boolean;
};

export type SceneRequest = { from: string };

/** What every presentation window shows in step. */
export type SharedPresentationState = {
	position: DeckPosition;
	blackout: boolean;
	laserOn: boolean;
	timer: PresentationTimer;
	/** Lines the presenter drew over the current slide, in scene coordinates. */
	ink: InkStroke[];
	/** The part of the slide the presenter zoomed into, or null for the whole slide. */
	zoom: SceneRect | null;
	/** True once the presenter moves on past the last click: the room sees the end screen. */
	ended: boolean;
};

/** One line drawn with the pen, as points in scene coordinates. */
export type InkStroke = { points: [number, number][] };

export type StateMessage = { from: string; state: SharedPresentationState };

/** A laser pointer point in scene coordinates; `glides` for points from the phone remote. */
export type LaserMessage = { from: string; x: number; y: number; glides: boolean };
