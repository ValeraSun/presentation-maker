import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type User = { id: string; email: string };
const initialState: { user: User | null } = { user: null };
const authSlice = createSlice({
	name: "auth",
	initialState,
	reducers: {
		sessionChanged(state, action: PayloadAction<User | null>) {
			state.user = action.payload;
		},
	},
});
const { sessionChanged } = authSlice.actions;
export { authSlice, sessionChanged };
