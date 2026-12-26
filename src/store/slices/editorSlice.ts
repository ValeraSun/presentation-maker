import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type EditorState = {
	activeSlideId: string | null;
	selectedObjectIds: string[];
	isPreviewMode: boolean;
	zoom: number;
};

const initialState: EditorState = {
	activeSlideId: null,
	selectedObjectIds: [],
	isPreviewMode: false,
	zoom: 1,
};

const editorSlice = createSlice({
	name: "editor",
	initialState,
	reducers: {
		setActiveSlide(state, action: PayloadAction<string | null>) {
			if (state.activeSlideId !== action.payload) {
				state.activeSlideId = action.payload;
				state.selectedObjectIds = [];
			}
		},
		selectObject(
			state,
			action: PayloadAction<{ objectId: string; multiple: boolean }>,
		) {
			const { objectId, multiple } = action.payload;
			if (!multiple) {
				state.selectedObjectIds = [objectId];
				return;
			}
			const index = state.selectedObjectIds.indexOf(objectId);
			if (index === -1) {
				state.selectedObjectIds.push(objectId);
			} else {
				state.selectedObjectIds.splice(index, 1);
			}
		},
		clearSelection(state) {
			state.selectedObjectIds = [];
		},
		setPreviewMode(state, action: PayloadAction<boolean>) {
			state.isPreviewMode = action.payload;
		},
		setZoom(state, action: PayloadAction<number>) {
			if (Number.isFinite(action.payload) && action.payload > 0) {
				state.zoom = action.payload;
			}
		},
	},
});

const {
	setActiveSlide,
	selectObject,
	clearSelection,
	setPreviewMode,
	setZoom,
} = editorSlice.actions;
export {
	editorSlice,
	setActiveSlide,
	selectObject,
	clearSelection,
	setPreviewMode,
	setZoom,
};
