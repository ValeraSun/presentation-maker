import type { RootState } from "./index.js";

const getPresentation = (state: RootState) => state.presentation;
const getActiveSlideId = (state: RootState) => state.editor.activeSlideId;
const getSelectedIds = (state: RootState) => state.editor.selectedObjectIds;
const getPreviewMode = (state: RootState) => state.editor.isPreviewMode;
const getCanUndo = (state: RootState) => state.history.past.length > 0;
const getCanRedo = (state: RootState) => state.history.future.length > 0;

function getActiveSlide(state: RootState) {
	return state.presentation.slides.find(
		(slide) => slide.id === state.editor.activeSlideId,
	);
}

export {
	getActiveSlide,
	getActiveSlideId,
	getCanRedo,
	getCanUndo,
	getPresentation,
	getPreviewMode,
	getSelectedIds,
};
