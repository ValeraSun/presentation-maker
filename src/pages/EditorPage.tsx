import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { App } from "@/components/App.js";
import { PreviewOverlay } from "@/components/PreviewOverlay.js";
import { createPresentation } from "@/functions/presentation.js";
import { useAutoSave } from "@/hooks/useAutoSave.js";
import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import { createDocument, fetchDocument } from "@/store/slices/serverSlice.js";
import { setActiveSlide } from "@/store/slices/editorSlice.js";
import styles from "./Pages.module.css";

function Editor() {
	useAutoSave();
	return <App />;
}

function Viewer() {
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const presentation = useAppSelector((state) => state.presentation);
	const active = useAppSelector((state) => state.editor.activeSlideId);
	useEffect(() => {
		function handle(event: KeyboardEvent) {
			if (event.key === "Escape") navigate("/");
			const index = presentation.slides.findIndex(
				(slide) => slide.id === active,
			);
			const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
				event.key
			];
			if (!step) return;
			const slide = presentation.slides[index + step];
			if (slide) dispatch(setActiveSlide(slide.id));
		}
		document.addEventListener("keydown", handle);
		return () => document.removeEventListener("keydown", handle);
	}, [presentation, active, dispatch, navigate]);
	return (
		<PreviewOverlay presentation={presentation} onClose={() => navigate("/")} />
	);
}

function EditorPage({ view = false }: { view?: boolean }) {
	const { id } = useParams();
	const [loaded, setLoaded] = useState("");
	const [failed, setFailed] = useState(false);
	const [attempt, retry] = useState(0);
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	useEffect(() => {
		let active = true;
		setFailed(false);
		setLoaded("");
		async function open() {
			try {
				if (id) {
					await dispatch(fetchDocument(id)).unwrap();
					if (active) setLoaded(id);
				} else {
					const created = await dispatch(
						createDocument(createPresentation("Без названия")),
					).unwrap();
					if (active) navigate("/editor/" + created, { replace: true });
				}
			} catch {
				if (active) setFailed(true);
			}
		}
		void open();
		return () => {
			active = false;
		};
	}, [id, attempt, dispatch, navigate]);

	if (failed)
		return (
			<main className={styles.library}>
				<p role="alert">
					Презентация недоступна. Проверьте подключение и права доступа.
				</p>
				<button type="button" onClick={() => retry(attempt + 1)}>
					Повторить
				</button>{" "}
				<Link to="/">Мои презентации</Link>
			</main>
		);
	if (!id || loaded !== id)
		return (
			<p className={styles.library} role="status">
				Загрузка…
			</p>
		);
	return view ? <Viewer /> : <Editor />;
}

export { EditorPage };
