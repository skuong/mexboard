const TURNED_OFF_KEY = 'isSyncTurnedOff';

export const isSyncTurnedOff = () => sessionStorage.getItem(TURNED_OFF_KEY) !== null;

export const rememberSyncTurnedOff = () => sessionStorage.setItem(TURNED_OFF_KEY, 'true');

export const forgetSyncTurnedOff = () => sessionStorage.removeItem(TURNED_OFF_KEY);
