import { beforeEach, describe, expect, it } from 'vitest';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';

const store = useSelectedClipboardItemStore;

describe('useSelectedClipboardItemStore', () => {
	beforeEach(() => {
		store.setState({ selectedId: null, listedIds: [] });
		store.getState().setListedIds([7, 5, 3]);
	});

	it('pastes the top clip when nothing is selected', () => {
		expect(store.getState().getSelectedOrFirstId()).toBe(7);
	});

	it('pastes the selected clip when there is one', () => {
		store.getState().select(3);
		expect(store.getState().getSelectedOrFirstId()).toBe(3);
	});

	it('pastes the top clip once the selected one left the list', () => {
		store.getState().select(3);
		store.getState().setListedIds([7, 5]);
		expect(store.getState().getSelectedOrFirstId()).toBe(7);
	});

	it('moves the selection through the listed clips', () => {
		store.getState().stepSelection('next');
		store.getState().stepSelection('next');
		expect(store.getState().selectedId).toBe(5);
		store.getState().stepSelection('previous');
		expect(store.getState().selectedId).toBe(7);
	});

	it('has nothing to paste in an empty list', () => {
		store.getState().setListedIds([]);
		expect(store.getState().getSelectedOrFirstId()).toBeNull();
	});
});
