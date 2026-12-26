import { configureStore, type UnknownAction } from "@reduxjs/toolkit";
import { editorSlice, setActiveSlide } from "./slices/editorSlice.js";
import { historySlice, redo, undo } from "./slices/historySlice.js";
import {
	presentationActions,
	presentationSlice,
} from "./slices/presentationSlice.js";

const initialState = {
	presentation: presentationSlice.getInitialState(),
	editor: editorSlice.getInitialState(),
	history: historySlice.getInitialState(),
};

type RootState = typeof initialState;

function rootReducer(state = initialState, action: UnknownAction): RootState {
	let { presentation, editor, history } = state;
	const { record, stepBack, stepForward } = historySlice.actions;

	if (presentationActions.setPresentation.match(action)) {
		presentation = presentationSlice.reducer(presentation, action);
		history = initialState.history;
		editor = initialState.editor;
	} else if (undo.match(action) || redo.match(action)) {
		const backwards = undo.match(action);
		const stack = backwards ? history.past : history.future;
		if (!stack.length) return state;

		const step = backwards ? stepBack : stepForward;
		history = historySlice.reducer(history, step(presentation));
		presentation = stack[stack.length - 1];
	} else {
		editor = editorSlice.reducer(editor, action);
		presentation = presentationSlice.reducer(presentation, action);
		if (presentation !== state.presentation) {
			history = historySlice.reducer(history, record(state.presentation));
		}
	}

	if (
		editor === state.editor &&
		presentation === state.presentation &&
		history === state.history
	) {
		return state;
	}

	const active = presentation.slides.find(
		(slide) => slide.id === editor.activeSlideId,
	);
	if (!active) {
		if (setActiveSlide.match(action)) return state;
		editor = editorSlice.reducer(
			editor,
			setActiveSlide(presentation.slides[0]?.id ?? null),
		);
		if (!presentation.slides.length && editor.isPreviewMode) {
			editor = { ...editor, isPreviewMode: false };
		}
	} else if (editor.selectedObjectIds.length) {
		const ids = editor.selectedObjectIds.filter((id) =>
			active.objects.some((object) => object.id === id),
		);
		if (ids.length !== editor.selectedObjectIds.length) {
			editor = { ...editor, selectedObjectIds: ids };
		}
	}

	return { presentation, editor, history };
}

const store = configureStore({ reducer: rootReducer });
type AppDispatch = typeof store.dispatch;

export { type AppDispatch, type RootState, rootReducer, store };
