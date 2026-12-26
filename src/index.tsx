import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import {
	createBrowserRouter,
	Navigate,
	Outlet,
	RouterProvider,
} from "react-router-dom";
import { pb } from "@/lib/pocketbase.js";
import { AuthPage } from "@/pages/AuthPage.js";
import { EditorPage } from "@/pages/EditorPage.js";
import styles from "@/pages/Pages.module.css";
import { PresentationsPage } from "@/pages/PresentationsPage.js";
import { currentUser, logout } from "@/services/auth.js";
import { clearImages } from "@/services/storage.js";
import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import { store } from "@/store/index.js";
import { sessionChanged } from "@/store/slices/authSlice.js";
import { notify } from "@/store/slices/serverSlice.js";

function ProtectedRoute() {
	const user = useAppSelector((state) => state.auth.user);
	return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function Toast() {
	const message = useAppSelector((state) => state.server.toast);
	const dispatch = useAppDispatch();
	useEffect(() => {
		if (!message) return;
		const timer = setTimeout(() => dispatch(notify("")), 3500);
		return () => clearTimeout(timer);
	}, [message, dispatch]);
	return message ? (
		<div role="status" className={styles.toast}>
			{message}
		</div>
	) : null;
}

pb.authStore.onChange(() => {
	const user = currentUser();
	if (store.getState().auth.user?.id !== user?.id) clearImages();
	store.dispatch(sessionChanged(user));
}, true);

pb.afterSend = (response, data) => {
	if (response.status === 401 && pb.authStore.token) logout();
	return data;
};

const router = createBrowserRouter([
	{ path: "/login", element: <AuthPage /> },
	{ path: "/register", element: <AuthPage register /> },
	{
		element: <ProtectedRoute />,
		children: [
			{ path: "/", element: <PresentationsPage /> },
			{ path: "/editor/:id?", element: <EditorPage /> },
			{ path: "/view/:id", element: <EditorPage view /> },
		],
	},
	{ path: "*", element: <Navigate to="/" replace /> },
]);

const container = document.getElementById("root");
if (!container) throw new Error("Не найден контейнер приложения");

createRoot(container).render(
	<Provider store={store}>
		<RouterProvider router={router} />
		<Toast />
	</Provider>,
);
