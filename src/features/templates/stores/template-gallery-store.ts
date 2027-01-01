import { create } from 'zustand';

type TemplateGalleryState = {
	open: boolean;
	setOpen: (open: boolean) => void;
};

export const useTemplateGalleryStore = create<TemplateGalleryState>()((set) => ({
	open: false,
	setOpen: (open) => set({ open }),
}));

export const openTemplateGallery = () => useTemplateGalleryStore.getState().setOpen(true);
export const closeTemplateGallery = () => useTemplateGalleryStore.getState().setOpen(false);
