import {
	createAction,
	createSlice,
	type PayloadAction,
} from "@reduxjs/toolkit";
import type { Presentation } from "@/types/presentation.js";

type HistoryState = {
	past: Presentation[];
	future: Presentation[];
};

const initialState: HistoryState = { past: [], future: [] };
const undo = createAction("history/undo");
const redo = createAction("history/redo");

const historySlice = createSlice({
	name: "history",
	initialState,
	reducers: {
		record(state, action: PayloadAction<Presentation>) {
			state.past.push(action.payload);
			state.future = [];
		},
		stepBack(state, action: PayloadAction<Presentation>) {
			state.past.pop();
			state.future.push(action.payload);
		},
		stepForward(state, action: PayloadAction<Presentation>) {
			state.future.pop();
			state.past.push(action.payload);
		},
	},
});

export { historySlice, undo, redo };
