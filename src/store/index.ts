import { configureStore, type UnknownAction } from "@reduxjs/toolkit";
import { authSlice, sessionChanged } from "./slices/authSlice.js";
import { editorSlice, setActiveSlide } from "./slices/editorSlice.js";
import { historySlice, redo, undo } from "./slices/historySlice.js";
import {
	presentationActions,
	presentationSlice,
} from "./slices/presentationSlice.js";
import {
	createDocument,
	deleteDocument,
	fetchDocument,
	markDirty,
	serverSlice,
} from "./slices/serverSlice.js";

const initialState = {
	presentation: presentationSlice.getInitialState(),
	editor: editorSlice.getInitialState(),
	history: historySlice.getInitialState(),
};

function reduceEditor(state: typeof initialState, action: UnknownAction) {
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

const appState = {
	...initialState,
	auth: authSlice.getInitialState(),
	server: serverSlice.getInitialState(),
};
type RootState = typeof appState;

function rootReducer(state = appState, action: UnknownAction): RootState {
	const auth = authSlice.reducer(state.auth, action);
	if (sessionChanged.match(action) && auth.user?.id !== state.auth.user?.id) {
		return { ...appState, auth };
	}

	let server = serverSlice.reducer(state.server, action);
	if (
		fetchDocument.fulfilled.match(action) &&
		action.meta.requestId === state.server.request
	) {
		const loaded = reduceEditor(
			initialState,
			presentationActions.setPresentation(action.payload),
		);
		return { ...loaded, auth, server };
	}
	if (
		(createDocument.fulfilled.match(action) ||
			deleteDocument.fulfilled.match(action)) &&
		action.meta.requestId === state.server.request
	) {
		return { ...initialState, auth, server };
	}

	const next = reduceEditor(state, action);
	if (
		next.presentation !== state.presentation &&
		!presentationActions.setPresentation.match(action)
	) {
		server = serverSlice.reducer(server, markDirty());
	}
	if (next === state && auth === state.auth && server === state.server)
		return state;
	return { ...next, auth, server };
}

const store = configureStore({ reducer: rootReducer });
type AppDispatch = typeof store.dispatch;

export { type AppDispatch, type RootState, rootReducer, store };
