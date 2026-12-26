import {
	createAsyncThunk,
	createSlice,
	type PayloadAction,
} from "@reduxjs/toolkit";
import * as api from "@/services/presentation.js";

const fetchList = createAsyncThunk("server/list", api.listPresentations);
const fetchDocument = createAsyncThunk("server/get", api.getPresentation);
const saveDocument = createAsyncThunk("server/save", api.saveDocument);
const createDocument = createAsyncThunk("server/create", api.createDocument);
const deleteDocument = createAsyncThunk("server/delete", api.deleteDocument);

type ServerState = {
	items: Awaited<ReturnType<typeof api.listPresentations>>;
	request: string | null;
	saveRequest: string | null;
	error: string;
	saveStatus: "saved" | "dirty" | "saving" | "error";
	toast: string;
};

const initialState: ServerState = {
	items: [],
	request: null,
	saveRequest: null,
	error: "",
	saveStatus: "saved",
	toast: "",
};

const serverSlice = createSlice({
	name: "server",
	initialState,
	reducers: {
		notify(state, action: PayloadAction<string>) {
			state.toast = action.payload;
		},
		markDirty(state) {
			state.saveStatus = "dirty";
		},
	},
	extraReducers(builder) {
		for (const thunk of [
			fetchList,
			fetchDocument,
			createDocument,
			deleteDocument,
		]) {
			builder.addCase(thunk.pending, (state, action) => {
				state.request = action.meta.requestId;
				state.error = "";
			});
			builder.addCase(thunk.rejected, (state, action) => {
				if (state.request !== action.meta.requestId) return;
				state.request = null;
				state.error =
					"Операция не удалась. Проверьте соединение и права доступа.";
			});
		}
		builder.addCase(fetchList.fulfilled, (state, action) => {
			if (state.request !== action.meta.requestId) return;
			state.items = action.payload;
			state.request = null;
		});
		builder.addCase(fetchDocument.fulfilled, (state, action) => {
			if (state.request !== action.meta.requestId) return;
			state.request = null;
			state.saveRequest = null;
			state.saveStatus = "saved";
		});
		builder.addCase(createDocument.fulfilled, (state, action) => {
			if (state.request !== action.meta.requestId) return;
			state.request = null;
			state.toast = "Презентация создана";
		});
		builder.addCase(deleteDocument.fulfilled, (state, action) => {
			if (state.request !== action.meta.requestId) return;
			state.items = state.items.filter((item) => item.id !== action.payload);
			state.request = null;
			state.toast = "Презентация удалена";
		});
		builder.addCase(saveDocument.pending, (state, action) => {
			state.saveRequest = action.meta.requestId;
			state.saveStatus = "saving";
		});
		builder.addCase(saveDocument.fulfilled, (state, action) => {
			if (state.saveRequest !== action.meta.requestId) return;
			state.saveRequest = null;
			if (state.saveStatus === "saving") state.saveStatus = "saved";
		});
		builder.addCase(saveDocument.rejected, (state, action) => {
			if (state.saveRequest !== action.meta.requestId) return;
			state.saveRequest = null;
			if (state.saveStatus === "saving") state.saveStatus = "error";
			state.toast =
				action.meta.arg.name.trim() && action.meta.arg.name.length <= 200
					? "Не удалось сохранить презентацию"
					: "Название должно содержать от 1 до 200 символов";
		});
	},
});

const { notify, markDirty } = serverSlice.actions;
export {
	serverSlice,
	notify,
	markDirty,
	fetchList,
	fetchDocument,
	saveDocument,
	createDocument,
	deleteDocument,
};
