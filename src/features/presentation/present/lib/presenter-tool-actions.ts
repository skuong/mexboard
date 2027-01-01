import { type PresenterTool, usePresenterToolStore } from '../stores/presenter-tool-store';
import { presentationActions } from './presentation-actions';

const store = () => usePresenterToolStore.getState();

export const presenterToolActions = {
	toggle: (tool: PresenterTool) => {
		const isTurningOn = store().tool !== tool;
		store().setTool(isTurningOn ? tool : null);
		if (isTurningOn) presentationActions.setLaserOn(false);
	},
	toggleLaser: () => {
		store().setTool(null);
		presentationActions.toggleLaser();
	},
	toggleOverview: () => store().setOverviewOpen(!store().overviewOpen),
};
