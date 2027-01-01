import { create } from 'zustand';
import { START_POSITION } from '../model/deck-position';
import { startTimer } from '../model/presentation-timer';
import type { PreparedShow } from '../player/lib/prepare-show';
import type {
	PresentationSnapshot,
	SharedPresentationState,
} from '../present/lib/presentation-events';

export type LaserPoint = { x: number; y: number; at: number; glides: boolean };

type PresentationSessionState = {
	show: PreparedShow | null;
	snapshot: PresentationSnapshot | null;
	loadError: string | null;
	shared: SharedPresentationState;
	laser: LaserPoint | null;
	setShow: (show: PreparedShow, snapshot: PresentationSnapshot) => void;
	setLoadError: (message: string) => void;
	setShared: (shared: SharedPresentationState) => void;
	setLaser: (laser: LaserPoint | null) => void;
};

export const usePresentationSessionStore = create<PresentationSessionState>()((set) => ({
	show: null,
	snapshot: null,
	loadError: null,
	shared: {
		position: START_POSITION,
		blackout: false,
		laserOn: false,
		timer: startTimer(Date.now()),
		ink: [],
		zoom: null,
		ended: false,
	},
	laser: null,
	setShow: (show, snapshot) =>
		set((state) => ({
			show,
			snapshot,
			shared: { ...state.shared, position: show.startPosition, timer: startTimer(Date.now()) },
		})),
	setLoadError: (loadError) => set({ loadError }),
	setShared: (shared) => set({ shared }),
	setLaser: (laser) => set({ laser }),
}));
