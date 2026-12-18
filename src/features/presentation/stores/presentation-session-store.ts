import { create } from 'zustand';
import { START_POSITION } from '../model/deck-position';
import type { PreparedShow } from '../player/lib/prepare-show';
import type { SharedPresentationState } from '../present/lib/presentation-events';

/** The laser pointer's last point, in scene coordinates. */
export type LaserPoint = { x: number; y: number; at: number };

type PresentationSessionState = {
	show: PreparedShow | null;
	/** Set when the drawing could not be loaded or drawn. */
	loadError: string | null;
	shared: SharedPresentationState;
	laser: LaserPoint | null;
	setShow: (show: PreparedShow) => void;
	setLoadError: (message: string) => void;
	/** Changes the shared state here only; the sync hook tells the other windows. */
	setShared: (shared: SharedPresentationState) => void;
	setLaser: (laser: LaserPoint | null) => void;
};

export const usePresentationSessionStore = create<PresentationSessionState>()((set) => ({
	show: null,
	loadError: null,
	shared: { position: START_POSITION, blackout: false, laserOn: false },
	laser: null,
	setShow: (show) =>
		set((state) => ({ show, shared: { ...state.shared, position: show.startPosition } })),
	setLoadError: (loadError) => set({ loadError }),
	setShared: (shared) => set({ shared }),
	setLaser: (laser) => set({ laser }),
}));
